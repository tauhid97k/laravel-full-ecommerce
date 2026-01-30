<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderDiscount extends Model
{
    protected $fillable = [
        'order_number',
        'discount_percentage',
        'title',
        'description',
        'icon',
        'color',
        'is_active',
    ];

    protected $casts = [
        'order_number' => 'integer',
        'discount_percentage' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    /**
     * Scope to get only active discounts
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Get discount for a specific order number
     */
    public static function getDiscountForOrderNumber(int $orderNumber): ?self
    {
        return static::active()
            ->where('order_number', $orderNumber)
            ->first();
    }

    /**
     * Get all active offers for display
     */
    public static function getActiveOffers()
    {
        return static::active()
            ->orderBy('order_number')
            ->get();
    }

    /**
     * Calculate discount amount for a given subtotal
     */
    public function calculateDiscount(int $subtotalInCents): int
    {
        return (int) round($subtotalInCents * ($this->discount_percentage / 100));
    }
}
