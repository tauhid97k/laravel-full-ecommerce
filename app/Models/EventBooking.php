<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class EventBooking extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'event_id',
        'user_id',
        'booking_number',
        'first_name',
        'last_name',
        'email',
        'phone',
        'number_of_tickets',
        'total_price',
        'status',
        'payment_status',
        'payment_method',
        'payment_note',
        'order_id',
        'special_notes',
        'admin_notes',
        'confirmed_at',
        'cancelled_at',
        'attended_at',
    ];

    protected function casts(): array
    {
        return [
            'total_price' => 'integer',
            'confirmed_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'attended_at' => 'datetime',
        ];
    }

    /**
     * Generate unique booking number
     */
    public static function generateBookingNumber(): string
    {
        do {
            $number = 'BOOK-' . date('Ymd') . '-' . strtoupper(substr(uniqid(), -5));
        } while (self::where('booking_number', $number)->exists());

        return $number;
    }

    /**
     * Get total price in KShs
     */
    public function getTotalPriceInKshAttribute(): float
    {
        return $this->total_price / 100;
    }

    /**
     * Get formatted total price
     */
    public function getFormattedTotalPriceAttribute(): string
    {
        return 'KShs ' . number_format($this->total_price_in_ksh, 2);
    }

    /**
     * Relationships
     */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
