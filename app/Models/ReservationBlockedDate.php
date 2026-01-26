<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Carbon\Carbon;

class ReservationBlockedDate extends Model
{
    protected $fillable = [
        'blocked_date',
        'reason',
        'is_full_day',
        'blocked_from',
        'blocked_until',
    ];

    protected function casts(): array
    {
        return [
            'blocked_date' => 'date',
            'is_full_day' => 'boolean',
            'blocked_from' => 'datetime:H:i',
            'blocked_until' => 'datetime:H:i',
        ];
    }

    /**
     * Check if a specific date is blocked
     */
    public static function isDateBlocked(string|Carbon $date): bool
    {
        if (is_string($date)) {
            $date = Carbon::parse($date);
        }

        return static::where('blocked_date', $date->format('Y-m-d'))
            ->where('is_full_day', true)
            ->exists();
    }

    /**
     * Check if a specific time slot is blocked on a date
     */
    public static function isTimeSlotBlocked(string|Carbon $date, string $startTime, string $endTime): bool
    {
        if (is_string($date)) {
            $date = Carbon::parse($date);
        }

        $dateStr = $date->format('Y-m-d');

        // Check for full day block
        if (static::where('blocked_date', $dateStr)->where('is_full_day', true)->exists()) {
            return true;
        }

        // Check for partial day block overlapping with the time slot
        return static::where('blocked_date', $dateStr)
            ->where('is_full_day', false)
            ->where(function ($query) use ($startTime, $endTime) {
                $query->where(function ($q) use ($startTime, $endTime) {
                    $q->where('blocked_from', '<', $endTime)
                      ->where('blocked_until', '>', $startTime);
                });
            })
            ->exists();
    }

    /**
     * Scope to get future blocked dates
     */
    public function scopeFuture(Builder $query): Builder
    {
        return $query->where('blocked_date', '>=', now()->format('Y-m-d'));
    }

    /**
     * Scope to order by date
     */
    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('blocked_date', 'asc');
    }

    /**
     * Get blocked dates for a date range (for calendar display)
     */
    public static function getBlockedDatesInRange(string $startDate, string $endDate): array
    {
        return static::whereBetween('blocked_date', [$startDate, $endDate])
            ->where('is_full_day', true)
            ->pluck('blocked_date')
            ->map(fn ($date) => $date->format('Y-m-d'))
            ->toArray();
    }
}
