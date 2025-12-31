<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class TableReservation extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'reservation_number',
        'first_name',
        'last_name',
        'email',
        'phone',
        'reservation_date',
        'reservation_time',
        'number_of_guests',
        'special_notes',
        'deposit_amount',
        'status',
        'payment_status',
        'payment_method',
        'payment_note',
        'order_id',
        'admin_notes',
        'confirmed_at',
        'cancelled_at',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'reservation_date' => 'date',
            'reservation_time' => 'datetime',
            'deposit_amount' => 'integer',
            'confirmed_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    /**
     * Generate unique reservation number
     */
    public static function generateReservationNumber(): string
    {
        do {
            $number = 'RES-' . date('Ymd') . '-' . strtoupper(substr(uniqid(), -5));
        } while (self::where('reservation_number', $number)->exists());

        return $number;
    }

    /**
     * Get deposit amount in KShs
     */
    public function getDepositAmountInKshAttribute(): float
    {
        return $this->deposit_amount / 100;
    }

    /**
     * Get formatted deposit amount
     */
    public function getFormattedDepositAmountAttribute(): string
    {
        return 'KShs ' . number_format($this->deposit_amount_in_ksh, 2);
    }

    /**
     * Relationships
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
