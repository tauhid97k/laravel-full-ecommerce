<?php

namespace App\Models;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\Relations\MorphOne;
use Illuminate\Support\Facades\DB;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Order extends Model
{
    use HasFactory, SoftDeletes, LogsActivity;

    protected $fillable = [
        'order_number',
        'user_id',
        'seller_id',
        'subtotal',
        'shipping_cost',
        'discount_amount',
        'total',
        'gift_card_id',
        'gift_card_amount_used',
        'status',
        'payment_status',
        'payment_method',
        'payment_note',
        'shipping_name',
        'shipping_phone',
        'shipping_email',
        'shipping_address',
        'shipping_city',
        'shipping_area',
        'shipping_postal_code',
        'buyer_notes',
        'tracking_number',
        'shipping_provider',
        'shipped_at',
        'delivered_at',
        'seller_notes',
        'cancelled_at',
        'cancellation_reason',
    ];

    protected function casts(): array
    {
        return [
            'subtotal' => 'integer',
            'shipping_cost' => 'integer',
            'total' => 'integer',
            'status' => OrderStatus::class,
            'payment_status' => PaymentStatus::class,
            'shipped_at' => 'datetime',
            'delivered_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    // ==================== PRICE ACCESSORS ====================

    /**
     * Get subtotal in KShs
     */
    public function getSubtotalInKshsAttribute(): float
    {
        return $this->subtotal / 100;
    }

    /**
     * Get shipping cost in KShs
     */
    public function getShippingCostInKshsAttribute(): float
    {
        return $this->shipping_cost / 100;
    }

    /**
     * Get total in KShs
     */
    public function getTotalInKshsAttribute(): float
    {
        return $this->total / 100;
    }

    /**
     * Get formatted subtotal
     */
    public function getFormattedSubtotalAttribute(): string
    {
        return 'KShs ' . number_format($this->subtotal_in_kshs, 2);
    }

    /**
     * Get formatted shipping cost
     */
    public function getFormattedShippingCostAttribute(): string
    {
        return 'KShs ' . number_format($this->shipping_cost_in_kshs, 2);
    }

    /**
     * Get formatted total
     */
    public function getFormattedTotalAttribute(): string
    {
        return 'KShs ' . number_format($this->total_in_kshs, 2);
    }

    /**
     * Activity log options
     */
    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['status', 'payment_status', 'tracking_number', 'shipping_provider'])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }

    /**
     * Boot the model
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($order) {
            if (empty($order->order_number)) {
                $order->order_number = self::generateOrderNumber();
            }
        });
    }

    /**
     * Generate unique order number with collision protection
     * Uses database transaction with uniqueness check to prevent duplicates
     */
    public static function generateOrderNumber(): string
    {
        return DB::transaction(function () {
            $maxAttempts = 10;
            $attempt = 0;

            do {
                $date = now()->format('Ymd');
                // Use cryptographically secure random string instead of time-based uniqid()
                $random = strtoupper(\Illuminate\Support\Str::random(6));
                $orderNumber = "ORD-{$date}-{$random}";
                
                // Check uniqueness with lock to prevent race condition
                $exists = static::where('order_number', $orderNumber)->lockForUpdate()->exists();
                
                $attempt++;
                
                if (!$exists) {
                    return $orderNumber;
                }
                
                if ($attempt >= $maxAttempts) {
                    throw new \RuntimeException('Failed to generate unique order number after ' . $maxAttempts . ' attempts');
                }
            } while (true);
        });
    }

    // ==================== SCOPES ====================

    /**
     * Scope: Pending orders
     */
    public function scopePending($query)
    {
        return $query->where('status', OrderStatus::PENDING);
    }

    /**
     * Scope: Confirmed orders
     */
    public function scopeConfirmed($query)
    {
        return $query->where('status', OrderStatus::CONFIRMED);
    }

    /**
     * Scope: Processing orders
     */
    public function scopeProcessing($query)
    {
        return $query->where('status', OrderStatus::PROCESSING);
    }

    /**
     * Scope: Shipped orders
     */
    public function scopeShipped($query)
    {
        return $query->where('status', OrderStatus::SHIPPED);
    }

    /**
     * Scope: Delivered orders
     */
    public function scopeDelivered($query)
    {
        return $query->where('status', OrderStatus::DELIVERED);
    }

    /**
     * Scope: Cancelled orders
     */
    public function scopeCancelled($query)
    {
        return $query->where('status', OrderStatus::CANCELLED);
    }

    /**
     * Scope: Active orders (not cancelled/refunded)
     */
    public function scopeActive($query)
    {
        return $query->whereNotIn('status', [OrderStatus::CANCELLED, OrderStatus::REFUNDED]);
    }

    /**
     * Scope: For seller
     */
    public function scopeForSeller($query, int $sellerId)
    {
        return $query->where('seller_id', $sellerId);
    }

    /**
     * Scope: For buyer
     */
    public function scopeForBuyer($query, int $userId)
    {
        return $query->where('user_id', $userId);
    }

    // ==================== RELATIONSHIPS ====================

    /**
     * Get the buyer
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Alias for user - the buyer
     */
    public function buyer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Get the seller
     */
    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    /**
     * Get order items
     */
    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    /**
     * Get transactions for this order
     */
    public function transactions(): MorphMany
    {
        return $this->morphMany(Transaction::class, 'transactionable');
    }

    /**
     * Get the latest transaction
     */
    public function latestTransaction()
    {
        return $this->morphOne(Transaction::class, 'transactionable')->latestOfMany();
    }

    // ==================== HELPER METHODS ====================

    /**
     * Check if order can be confirmed
     */
    public function canBeConfirmed(): bool
    {
        return $this->status === OrderStatus::PENDING;
    }

    /**
     * Check if order can be processed
     */
    public function canBeProcessed(): bool
    {
        return $this->status === OrderStatus::CONFIRMED;
    }

    /**
     * Check if order can be shipped
     */
    public function canBeShipped(): bool
    {
        return $this->status === OrderStatus::PROCESSING;
    }

    /**
     * Check if order can be delivered
     */
    public function canBeDelivered(): bool
    {
        return $this->status === OrderStatus::SHIPPED;
    }

    /**
     * Check if order can be cancelled
     */
    public function canBeCancelled(): bool
    {
        return in_array($this->status, [OrderStatus::PENDING, OrderStatus::CONFIRMED]);
    }

    /**
     * Confirm order
     */
    public function confirm(): void
    {
        $this->update(['status' => OrderStatus::CONFIRMED]);
    }

    /**
     * Mark as processing
     */
    public function markAsProcessing(): void
    {
        $this->update(['status' => OrderStatus::PROCESSING]);
    }

    /**
     * Mark as shipped
     */
    public function markAsShipped(?string $trackingNumber = null, ?string $shippingProvider = null): void
    {
        $this->update([
            'status' => OrderStatus::SHIPPED,
            'tracking_number' => $trackingNumber,
            'shipping_provider' => $shippingProvider,
            'shipped_at' => now(),
        ]);
    }

    /**
     * Mark as delivered
     */
    public function markAsDelivered(): void
    {
        $this->update([
            'status' => OrderStatus::DELIVERED,
            'delivered_at' => now(),
        ]);
    }

    /**
     * Cancel order
     */
    public function cancel(?string $reason = null): void
    {
        $this->update([
            'status' => OrderStatus::CANCELLED,
            'cancelled_at' => now(),
            'cancellation_reason' => $reason,
        ]);

        // Restore stock using batch update - single query instead of N queries
        $stockQuantities = [];
        foreach ($this->items as $item) {
            if ($item->product_id) {
                $stockQuantities[$item->product_id] = ($stockQuantities[$item->product_id] ?? 0) + $item->quantity;
            }
        }

        if (!empty($stockQuantities)) {
            Product::batchIncrementStock($stockQuantities);
        }
    }

    /**
     * Mark as paid
     */
    public function markAsPaid(?string $paymentMethod = null, ?string $paymentNote = null): void
    {
        $this->update([
            'payment_status' => PaymentStatus::PAID,
            'payment_method' => $paymentMethod ?? $this->payment_method,
            'payment_note' => $paymentNote ?? $this->payment_note,
        ]);
    }

    /**
     * Get total items count
     */
    public function getTotalItemsAttribute(): int
    {
        return $this->items->sum('quantity');
    }

    /**
     * Get status label
     */
    public function getStatusLabelAttribute(): string
    {
        return $this->status->label();
    }

    /**
     * Get payment status label
     */
    public function getPaymentStatusLabelAttribute(): string
    {
        return $this->payment_status->label();
    }
}
