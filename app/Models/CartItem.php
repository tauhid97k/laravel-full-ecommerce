<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CartItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'cart_id',
        'product_id',
        'event_id',
        'pricing_tier',
        'quantity',
        'unit_price',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'unit_price' => 'integer',
            'pricing_tier' => 'string',
        ];
    }

    // ==================== PRICE ACCESSORS ====================

    /**
     * Get unit price in KShs (uses effective/discounted price)
     */
    public function getUnitPriceInKshsAttribute(): float
    {
        return $this->effective_unit_price / 100;
    }

    /**
     * Get formatted unit price (uses effective/discounted price)
     */
    public function getFormattedUnitPriceAttribute(): string
    {
        return 'KShs ' . number_format($this->unit_price_in_kshs, 2);
    }

    // ==================== RELATIONSHIPS ====================

    /**
     * Get the cart
     */
    public function cart(): BelongsTo
    {
        return $this->belongsTo(Cart::class);
    }

    /**
     * Get the product
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Get the event
     */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    /**
     * Check if item is a product
     */
    public function isProduct(): bool
    {
        return $this->product_id !== null;
    }

    /**
     * Check if item is an event
     */
    public function isEvent(): bool
    {
        return $this->event_id !== null;
    }

    // ==================== HELPER METHODS ====================

    /**
     * Get the effective unit price (uses product's current discounted price if available)
     */
    public function getEffectiveUnitPriceAttribute(): int
    {
        if ($this->product) {
            return $this->product->discounted_price;
        }
        return $this->unit_price;
    }

    /**
     * Get line total in cents (using effective/discounted price)
     */
    public function getTotalAttribute(): int
    {
        return $this->quantity * $this->effective_unit_price;
    }

    /**
     * Get line total in KShs
     */
    public function getTotalInKshsAttribute(): float
    {
        return $this->total / 100;
    }

    /**
     * Get formatted total
     */
    public function getFormattedTotalAttribute(): string
    {
        return 'KShs ' . number_format($this->total_in_kshs, 2);
    }

    /**
     * Update quantity
     */
    public function updateQuantity(int $quantity): void
    {
        if ($quantity <= 0) {
            $this->delete();
            return;
        }

        $this->update(['quantity' => $quantity]);
    }

    /**
     * Increment quantity
     */
    public function incrementQuantity(int $amount = 1): void
    {
        $this->increment('quantity', $amount);
    }

    /**
     * Decrement quantity
     */
    public function decrementQuantity(int $amount = 1): void
    {
        $newQuantity = $this->quantity - $amount;

        if ($newQuantity <= 0) {
            $this->delete();
            return;
        }

        $this->decrement('quantity', $amount);
    }
}
