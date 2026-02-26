<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class DeliverySetting extends Model
{
    protected $fillable = [
        'key',
        'value',
        'type',
        'group',
        'label',
        'description',
    ];

    /**
     * Get a setting value by key
     */
    public static function get(string $key, mixed $default = null): mixed
    {
        $setting = Cache::remember("delivery_setting_{$key}", 3600, function () use ($key) {
            return static::where('key', $key)->first();
        });

        if (!$setting) {
            return $default;
        }

        return static::castValue($setting->value, $setting->type);
    }

    /**
     * Set a setting value
     */
    public static function set(string $key, mixed $value, ?string $type = null): void
    {
        $setting = static::where('key', $key)->first();

        if ($setting) {
            $setting->update([
                'value' => is_array($value) ? json_encode($value) : (string) $value,
                'type' => $type ?? $setting->type,
            ]);
        } else {
            static::create([
                'key' => $key,
                'value' => is_array($value) ? json_encode($value) : (string) $value,
                'type' => $type ?? 'string',
            ]);
        }

        Cache::forget("delivery_setting_{$key}");
    }

    /**
     * Get all settings
     */
    public static function getAllSettings(): array
    {
        $settings = static::all();
        $result = [];

        foreach ($settings as $setting) {
            $result[$setting->key] = [
                'value' => static::castValue($setting->value, $setting->type),
                'type' => $setting->type,
                'group' => $setting->group,
                'label' => $setting->label,
                'description' => $setting->description,
            ];
        }

        return $result;
    }

    /**
     * Get settings by group
     */
    public static function getByGroup(string $group): array
    {
        $settings = static::where('group', $group)->get();
        $result = [];

        foreach ($settings as $setting) {
            $result[$setting->key] = static::castValue($setting->value, $setting->type);
        }

        return $result;
    }

    /**
     * Cast value based on type
     */
    protected static function castValue(?string $value, string $type): mixed
    {
        if ($value === null) {
            return null;
        }

        return match ($type) {
            'boolean' => (bool) $value,
            'integer' => (int) $value,
            'float' => (float) $value,
            'json' => json_decode($value, true),
            default => $value,
        };
    }

    /**
     * Clear all delivery settings cache
     */
    public static function clearCache(): void
    {
        $settings = static::all();
        foreach ($settings as $setting) {
            Cache::forget("delivery_setting_{$setting->key}");
        }
    }

    /**
     * Calculate delivery fee based on delivery method, order total, and item count
     *
     * @param string $method 'store_pickup', 'nairobi', or 'countrywide'
     * @param int $orderTotal Order total in cents
     * @param int $itemCount Number of items/bottles in the order
     * @return array ['fee' => int, 'free' => bool, 'message' => string]
     */
    public static function calculateDeliveryFee(string $method, int $orderTotal, int $itemCount = 1): array
    {
        switch ($method) {
            case 'store_pickup':
                if (!static::get('store_pickup_enabled', true)) {
                    return ['fee' => 0, 'free' => false, 'available' => false, 'message' => 'Store pickup is not available'];
                }
                $fee = static::get('store_pickup_fee', 0);
                return [
                    'fee' => $fee,
                    'free' => $fee === 0,
                    'available' => true,
                    'message' => $fee === 0 ? 'Free - Collect from store' : 'KES ' . number_format($fee / 100, 2),
                ];

            case 'nairobi':
                if (!static::get('nairobi_enabled', true)) {
                    return ['fee' => 0, 'free' => false, 'available' => false, 'message' => 'Nairobi delivery is not available'];
                }
                $threshold = static::get('nairobi_free_delivery_threshold', 600000);
                $deliveryFee = static::get('nairobi_delivery_fee', 30000);

                if ($orderTotal >= $threshold) {
                    return [
                        'fee' => 0,
                        'free' => true,
                        'available' => true,
                        'message' => 'Free delivery (order above KES ' . number_format($threshold / 100) . ')',
                    ];
                }

                $amountNeeded = $threshold - $orderTotal;
                return [
                    'fee' => $deliveryFee,
                    'free' => false,
                    'available' => true,
                    'message' => 'KES ' . number_format($deliveryFee / 100) . ' (Add KES ' . number_format($amountNeeded / 100) . ' for free delivery)',
                ];

            case 'countrywide':
                if (!static::get('countrywide_enabled', true)) {
                    return ['fee' => 0, 'free' => false, 'available' => false, 'message' => 'Countrywide delivery is not available'];
                }
                $baseFee = static::get('countrywide_delivery_fee', 60000);
                $bottleLimit = static::get('countrywide_bottle_limit', 6);
                $extraBottleFee = static::get('countrywide_extra_bottle_fee', 10000);

                $totalFee = $baseFee;
                $extraBottles = max(0, $itemCount - $bottleLimit);
                if ($extraBottles > 0) {
                    $totalFee += $extraBottles * $extraBottleFee;
                }

                $message = 'KES ' . number_format($totalFee / 100);
                if ($extraBottles > 0) {
                    $message .= ' (includes ' . $extraBottles . ' extra bottle' . ($extraBottles > 1 ? 's' : '') . ')';
                } else {
                    $message .= ' (up to ' . $bottleLimit . ' bottles)';
                }

                return [
                    'fee' => $totalFee,
                    'free' => false,
                    'available' => true,
                    'message' => $message,
                ];

            default:
                return ['fee' => 0, 'free' => false, 'available' => false, 'message' => 'Invalid delivery method'];
        }
    }

    /**
     * Get all available delivery options with their fees
     */
    public static function getDeliveryOptions(int $orderTotal, int $itemCount = 1): array
    {
        $options = [];

        // Store Pickup
        if (static::get('store_pickup_enabled', true)) {
            $pickup = static::calculateDeliveryFee('store_pickup', $orderTotal, $itemCount);
            $options['store_pickup'] = [
                'name' => 'Store Pickup',
                'description' => 'Collect your order from our store',
                'icon' => 'package',
                ...$pickup,
            ];
        }

        // Inside Nairobi
        if (static::get('nairobi_enabled', true)) {
            $nairobi = static::calculateDeliveryFee('nairobi', $orderTotal, $itemCount);
            $threshold = static::get('nairobi_free_delivery_threshold', 600000);
            $options['nairobi'] = [
                'name' => 'Inside Nairobi',
                'description' => 'Delivery within Nairobi city',
                'icon' => 'truck',
                'free_threshold' => $threshold,
                'free_threshold_formatted' => 'KES ' . number_format($threshold / 100),
                ...$nairobi,
            ];
        }

        // Countrywide
        if (static::get('countrywide_enabled', true)) {
            $countrywide = static::calculateDeliveryFee('countrywide', $orderTotal, $itemCount);
            $options['countrywide'] = [
                'name' => 'Outside Nairobi',
                'description' => 'Countrywide delivery',
                'icon' => 'globe',
                'bottle_limit' => static::get('countrywide_bottle_limit', 6),
                ...$countrywide,
            ];
        }

        return $options;
    }
}
