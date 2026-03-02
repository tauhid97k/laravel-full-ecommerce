<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GiftCardTransaction extends Model
{
    use HasFactory, HasUuids;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'gift_card_id',
        'type',
        'amount',
        'balance_after',
        'order_id',
        'created_by',
        'note',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'balance_after' => 'integer',
        ];
    }

    // ==================== ACCESSORS ====================

    public function getAmountInTakaAttribute(): float
    {
        return $this->amount / 100;
    }

    public function getBalanceAfterInTakaAttribute(): float
    {
        return $this->balance_after / 100;
    }

    public function getFormattedAmountAttribute(): string
    {
        $prefix = $this->amount >= 0 ? '+' : '';
        return $prefix . 'KShs ' . number_format(abs($this->amount) / 100, 2);
    }

    public function getFormattedBalanceAfterAttribute(): string
    {
        return 'KShs ' . number_format($this->balance_after / 100, 2);
    }

    public function getTypeDisplayAttribute(): string
    {
        return match($this->type) {
            'issue' => 'Issued',
            'redeem' => 'Redeemed',
            'refund_redeem' => 'Refunded',
            'expire' => 'Expired',
            'admin_adjust' => 'Admin Adjustment',
            default => ucfirst($this->type),
        };
    }

    // ==================== RELATIONSHIPS ====================

    public function giftCard(): BelongsTo
    {
        return $this->belongsTo(GiftCard::class);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // ==================== FORMATTING ====================

    public function formatForFrontend(): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'type_display' => $this->type_display,
            'amount' => $this->amount,
            'formatted_amount' => $this->formatted_amount,
            'balance_after' => $this->balance_after,
            'formatted_balance_after' => $this->formatted_balance_after,
            'order_id' => $this->order_id,
            'order_number' => $this->order?->order_number,
            'note' => $this->note,
            'created_at' => $this->created_at->toISOString(),
        ];
    }
}
