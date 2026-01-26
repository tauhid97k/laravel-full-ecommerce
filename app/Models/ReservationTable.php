<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Builder;

class ReservationTable extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'location',
        'min_capacity',
        'max_capacity',
        'description',
        'is_active',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'min_capacity' => 'integer',
            'max_capacity' => 'integer',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    /**
     * Get reservations for this table
     */
    public function reservations(): HasMany
    {
        return $this->hasMany(TableReservation::class, 'reservation_table_id');
    }

    /**
     * Scope to get only active tables
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope to order by sort order
     */
    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort_order', 'asc');
    }

    /**
     * Scope to filter by capacity
     */
    public function scopeForGuests(Builder $query, int $guests): Builder
    {
        return $query->where('min_capacity', '<=', $guests)
            ->where('max_capacity', '>=', $guests);
    }

    /**
     * Check if table is available for a specific date and time slot
     */
    public function isAvailable(string $date, string $startTime, string $endTime, ?int $excludeReservationId = null): bool
    {
        $query = $this->reservations()
            ->where('reservation_date', $date)
            ->whereIn('status', ['pending', 'confirmed'])
            ->where(function ($q) use ($startTime, $endTime) {
                // Check for overlapping time slots
                $q->where(function ($inner) use ($startTime, $endTime) {
                    $inner->where('slot_start_time', '<', $endTime)
                          ->where('slot_end_time', '>', $startTime);
                });
            });

        if ($excludeReservationId) {
            $query->where('id', '!=', $excludeReservationId);
        }

        return $query->count() === 0;
    }

    /**
     * Get total capacity
     */
    public static function getTotalCapacity(): int
    {
        return static::active()->sum('max_capacity');
    }

    /**
     * Get available tables for a specific date, time, and party size
     */
    public static function getAvailableTables(string $date, string $startTime, string $endTime, int $guests): \Illuminate\Support\Collection
    {
        return static::active()
            ->forGuests($guests)
            ->ordered()
            ->get()
            ->filter(function ($table) use ($date, $startTime, $endTime) {
                return $table->isAvailable($date, $startTime, $endTime);
            });
    }
}
