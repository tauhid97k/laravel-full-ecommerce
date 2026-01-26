<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class ReservationSetting extends Model
{
    protected $fillable = [
        'key',
        'value',
        'type',
        'group',
        'description',
    ];

    /**
     * Get a setting value by key
     */
    public static function get(string $key, mixed $default = null): mixed
    {
        $setting = Cache::remember("reservation_setting_{$key}", 3600, function () use ($key) {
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

        Cache::forget("reservation_setting_{$key}");
    }

    /**
     * Get all settings grouped
     */
    public static function getAllGrouped(): array
    {
        $settings = static::all();
        $grouped = [];

        foreach ($settings as $setting) {
            $grouped[$setting->group][$setting->key] = [
                'value' => static::castValue($setting->value, $setting->type),
                'type' => $setting->type,
                'description' => $setting->description,
            ];
        }

        return $grouped;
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
     * Get operating hours
     */
    public static function getOperatingHours(): array
    {
        return static::get('operating_hours', [
            'monday' => ['open' => '10:00', 'close' => '22:00', 'is_open' => true],
            'tuesday' => ['open' => '10:00', 'close' => '22:00', 'is_open' => true],
            'wednesday' => ['open' => '10:00', 'close' => '22:00', 'is_open' => true],
            'thursday' => ['open' => '10:00', 'close' => '22:00', 'is_open' => true],
            'friday' => ['open' => '10:00', 'close' => '23:00', 'is_open' => true],
            'saturday' => ['open' => '10:00', 'close' => '23:00', 'is_open' => true],
            'sunday' => ['open' => '12:00', 'close' => '20:00', 'is_open' => true],
        ]);
    }

    /**
     * Check if reservations are enabled
     */
    public static function isEnabled(): bool
    {
        return static::get('reservations_enabled', true);
    }
}
