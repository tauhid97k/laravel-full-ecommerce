<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class ShippingZone extends Model
{
    use HasFactory, LogsActivity;

    protected $fillable = [
        'name',
        'country',
        'cities',
        'areas',
        'charge',
        'free_shipping_threshold',
        'is_active',
        'sort_order',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'cities' => 'array',
            'areas' => 'array',
            'charge' => 'integer',
            'free_shipping_threshold' => 'integer',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    /**
     * Get charge in KShs
     */
    public function getChargeInKshAttribute(): float
    {
        return $this->charge / 100;
    }

    /**
     * Get free shipping threshold in KShs
     */
    public function getFreeShippingThresholdInKshAttribute(): ?float
    {
        return $this->free_shipping_threshold ? $this->free_shipping_threshold / 100 : null;
    }

    /**
     * Get formatted charge
     */
    public function getFormattedChargeAttribute(): string
    {
        return 'KShs ' . number_format($this->charge_in_ksh, 2);
    }

    /**
     * Scope for active zones
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope for ordered zones
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('sort_order')->orderBy('name');
    }

    /**
     * Check if a location matches this zone
     */
    public function matchesLocation(string $city, ?string $area = null): bool
    {
        // Check if city matches
        if ($this->cities && in_array($city, $this->cities)) {
            // If area is specified, check if it matches
            if ($area && $this->areas) {
                return in_array($area, $this->areas);
            }
            return true;
        }

        return false;
    }

    /**
     * Calculate shipping charge for an order subtotal
     */
    public function calculateCharge(int $subtotalInCents): int
    {
        // Check if free shipping threshold is met
        if ($this->free_shipping_threshold && $subtotalInCents >= $this->free_shipping_threshold) {
            return 0;
        }

        return $this->charge;
    }

    /**
     * Activity log options
     */
    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['name', 'country', 'charge', 'free_shipping_threshold', 'is_active'])
            ->logOnlyDirty();
    }
}
