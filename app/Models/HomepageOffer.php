<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HomepageOffer extends Model
{
    use HasFactory;

    protected $fillable = [
        'icon',
        'offer_type',
        'discount_percent',
        'order_number',
        'min_order_amount',
        'main_text',
        'promo_text',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'sort_order' => 'integer',
        'discount_percent' => 'integer',
        'order_number' => 'integer',
        'min_order_amount' => 'decimal:2',
    ];

    const TYPE_DISCOUNT = 'discount';
    const TYPE_DELIVERY = 'delivery';
    const TYPE_PROMO = 'promo';

    /**
     * Get active discount offer for a specific order number
     */
    public static function getDiscountForOrder(int $orderNumber): ?self
    {
        return self::active()
            ->where('offer_type', self::TYPE_DISCOUNT)
            ->where('order_number', $orderNumber)
            ->first();
    }

    /**
     * Get free delivery threshold from active delivery offer
     */
    public static function getFreeDeliveryThreshold(): ?float
    {
        $offer = self::active()
            ->where('offer_type', self::TYPE_DELIVERY)
            ->whereNotNull('min_order_amount')
            ->first();

        return $offer?->min_order_amount;
    }

    /**
     * Available icons for offers
     */
    public static array $availableIcons = [
        'Gift' => 'Gift',
        'Truck' => 'Truck / Delivery',
        'Wine' => 'Wine',
        'Percent' => 'Percent / Discount',
        'Tag' => 'Tag / Price',
        'Sparkles' => 'Sparkles / Special',
        'Star' => 'Star',
        'Heart' => 'Heart',
        'Clock' => 'Clock / Time',
        'Zap' => 'Zap / Lightning',
        'Award' => 'Award',
        'ShoppingBag' => 'Shopping Bag',
    ];

    /**
     * Scope to get only active offers
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope to order by sort_order
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('sort_order');
    }

    /**
     * Check if max offers limit reached (4)
     */
    public static function canCreateMore(): bool
    {
        return self::count() < 4;
    }

    /**
     * Get count of active offers
     */
    public static function activeCount(): int
    {
        return self::active()->count();
    }
}
