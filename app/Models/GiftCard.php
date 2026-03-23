<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class GiftCard extends Model
{
    use HasFactory, SoftDeletes, HasUuids;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'code',
        'name',
        'slug',
        'description',
        'original_amount',
        'balance',
        'currency',
        'status',
        'purchaser_user_id',
        'recipient_email',
        'recipient_user_id',
        'claim_token',
        'claimed_at',
        'gift_message',
        'is_gift',
        'expires_at',
        'activated_at',
    ];

    protected function casts(): array
    {
        return [
            'original_amount' => 'integer',
            'balance' => 'integer',
            'is_gift' => 'boolean',
            'claimed_at' => 'datetime',
            'expires_at' => 'datetime',
            'activated_at' => 'datetime',
        ];
    }

    // ==================== BOOT ====================

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($giftCard) {
            if (empty($giftCard->code)) {
                $giftCard->code = static::generateUniqueCode();
            }
            if (empty($giftCard->slug)) {
                $giftCard->slug = Str::slug($giftCard->name) . '-' . Str::random(8);
            }
        });
    }

    // ==================== CODE GENERATION ====================

    public static function generateUniqueCode(): string
    {
        return DB::transaction(function () {
            $maxAttempts = 10;
            $attempt = 0;

            do {
                $code = strtoupper(Str::random(4) . '-' . Str::random(4) . '-' . Str::random(4));
                
                // Use lockForUpdate() to prevent race condition
                // This locks the row if it exists, preventing duplicate checks
                $exists = static::where('code', $code)->lockForUpdate()->exists();
                
                $attempt++;
                
                if (!$exists) {
                    return $code;
                }
                
                if ($attempt >= $maxAttempts) {
                    throw new \RuntimeException('Failed to generate unique gift card code after ' . $maxAttempts . ' attempts');
                }
            } while (true);
        });
    }

    public static function generateClaimToken(): string
    {
        return Str::random(64);
    }

    // ==================== PRICE ACCESSORS ====================

    public function getOriginalAmountInKshsAttribute(): float
    {
        return $this->original_amount / 100;
    }

    public function getBalanceInKshsAttribute(): float
    {
        return $this->balance / 100;
    }

    public function getUsedAmountAttribute(): int
    {
        return $this->original_amount - $this->balance;
    }

    public function getUsedAmountInKshsAttribute(): float
    {
        return $this->used_amount / 100;
    }

    public function getFormattedOriginalAmountAttribute(): string
    {
        return 'KShs ' . number_format($this->original_amount_in_kshs, 2);
    }

    public function getFormattedBalanceAttribute(): string
    {
        return 'KShs ' . number_format($this->balance_in_kshs, 2);
    }

    public function getFormattedUsedAmountAttribute(): string
    {
        return 'KShs ' . number_format($this->used_amount_in_kshs, 2);
    }

    // ==================== STATUS HELPERS ====================

    public function isPending(): bool
    {
        return $this->status === 'pending';
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    public function isClaimed(): bool
    {
        return in_array($this->status, ['claimed', 'partially_used', 'fully_used']);
    }

    public function isUsable(): bool
    {
        return in_array($this->status, ['claimed', 'partially_used'])
            && $this->balance > 0
            && !$this->isExpired();
    }

    public function isExpired(): bool
    {
        if ($this->status === 'expired') {
            return true;
        }

        if ($this->expires_at && $this->expires_at->isPast()) {
            return true;
        }

        return false;
    }

    public function isFullyUsed(): bool
    {
        return $this->status === 'fully_used' || $this->balance === 0;
    }

    public function isCancelled(): bool
    {
        return $this->status === 'cancelled';
    }

    // ==================== OWNERSHIP HELPERS ====================

    public function isOwnedBy(User $user): bool
    {
        return $this->recipient_user_id === $user->id;
    }

    public function isPurchasedBy(User $user): bool
    {
        return $this->purchaser_user_id === $user->id;
    }

    public function canBeUsedBy(User $user): bool
    {
        return $this->isOwnedBy($user) && $this->isUsable();
    }

    public function canBeClaimed(): bool
    {
        return $this->status === 'active'
            && $this->claim_token !== null
            && $this->recipient_user_id === null;
    }

    // ==================== ACTIONS ====================

    public function claim(User $user): bool
    {
        if (!$this->canBeClaimed()) {
            return false;
        }

        $this->update([
            'recipient_user_id' => $user->id,
            'claimed_at' => now(),
            'claim_token' => null,
            'status' => 'claimed',
        ]);

        return true;
    }

    public function redeem(int $amount, Order $order, ?User $user = null): bool
    {
        if ($amount <= 0 || $amount > $this->balance) {
            return false;
        }

        $newBalance = $this->balance - $amount;

        $this->transactions()->create([
            'type' => 'redeem',
            'amount' => -$amount,
            'balance_after' => $newBalance,
            'order_id' => $order->id,
            'created_by' => $user?->id,
        ]);

        $this->update([
            'balance' => $newBalance,
            'status' => $newBalance === 0 ? 'fully_used' : 'partially_used',
        ]);

        return true;
    }

    public function refund(int $amount, Order $order, ?User $user = null, ?string $note = null): bool
    {
        if ($amount <= 0 || $amount > $this->used_amount) {
            return false;
        }

        $newBalance = $this->balance + $amount;

        $this->transactions()->create([
            'type' => 'refund_redeem',
            'amount' => $amount,
            'balance_after' => $newBalance,
            'order_id' => $order->id,
            'created_by' => $user?->id,
            'note' => $note,
        ]);

        $this->update([
            'balance' => $newBalance,
            'status' => $newBalance === $this->original_amount ? 'claimed' : 'partially_used',
        ]);

        return true;
    }

    public function expire(?User $admin = null): bool
    {
        if ($this->balance === 0 || $this->status === 'expired') {
            return false;
        }

        $this->transactions()->create([
            'type' => 'expire',
            'amount' => -$this->balance,
            'balance_after' => 0,
            'created_by' => $admin?->id,
            'note' => 'Gift card expired',
        ]);

        $this->update([
            'balance' => 0,
            'status' => 'expired',
        ]);

        return true;
    }

    public function cancel(?User $admin = null, ?string $reason = null): bool
    {
        if ($this->status === 'cancelled') {
            return false;
        }

        if ($this->balance > 0) {
            $this->transactions()->create([
                'type' => 'admin_adjust',
                'amount' => -$this->balance,
                'balance_after' => 0,
                'created_by' => $admin?->id,
                'note' => $reason ?? 'Gift card cancelled',
            ]);
        }

        $this->update([
            'balance' => 0,
            'status' => 'cancelled',
        ]);

        return true;
    }

    public function adminAdjust(int $amount, User $admin, ?string $note = null): bool
    {
        $newBalance = $this->balance + $amount;

        if ($newBalance < 0) {
            return false;
        }

        $this->transactions()->create([
            'type' => 'admin_adjust',
            'amount' => $amount,
            'balance_after' => $newBalance,
            'created_by' => $admin->id,
            'note' => $note ?? 'Admin adjustment',
        ]);

        $this->update([
            'balance' => $newBalance,
            'status' => $this->determineStatus($newBalance),
        ]);

        return true;
    }

    protected function determineStatus(int $balance): string
    {
        if ($balance === 0) {
            return 'fully_used';
        }

        if ($balance < $this->original_amount) {
            return 'partially_used';
        }

        return $this->isClaimed() ? 'claimed' : $this->status;
    }

    // ==================== SCOPES ====================

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeClaimed($query)
    {
        return $query->whereIn('status', ['claimed', 'partially_used']);
    }

    public function scopeUsable($query)
    {
        return $query->whereIn('status', ['claimed', 'partially_used'])
            ->where('balance', '>', 0)
            ->where(function ($q) {
                $q->whereNull('expires_at')
                    ->orWhere('expires_at', '>', now());
            });
    }

    public function scopeForUser($query, User $user)
    {
        return $query->where('recipient_user_id', $user->id);
    }

    public function scopePurchasedBy($query, User $user)
    {
        return $query->where('purchaser_user_id', $user->id);
    }

    public function scopeNotExpired($query)
    {
        return $query->where(function ($q) {
            $q->whereNull('expires_at')
                ->orWhere('expires_at', '>', now());
        });
    }

    // ==================== RELATIONSHIPS ====================

    public function purchaser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'purchaser_user_id');
    }

    public function recipient(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recipient_user_id');
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(GiftCardTransaction::class)->orderBy('created_at', 'desc');
    }

    // ==================== FORMATTING ====================

    public function formatForFrontend(): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'original_amount' => $this->original_amount,
            'balance' => $this->balance,
            'formatted_original_amount' => $this->formatted_original_amount,
            'formatted_balance' => $this->formatted_balance,
            'status' => $this->status,
            'is_gift' => $this->is_gift,
            'is_usable' => $this->isUsable(),
            'is_expired' => $this->isExpired(),
            'expires_at' => $this->expires_at?->toISOString(),
            'claimed_at' => $this->claimed_at?->toISOString(),
        ];
    }

    // ==================== ROUTE KEY ====================

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
