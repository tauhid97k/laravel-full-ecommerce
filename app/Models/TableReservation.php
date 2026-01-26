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
        'slot_start_time',
        'slot_end_time',
        'number_of_guests',
        'special_notes',
        'occasion',
        'deposit_amount',
        'status',
        'payment_status',
        'payment_method',
        'payment_note',
        'captcha_token',
        'captcha_score',
        'source',
        'order_id',
        'reservation_table_id',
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
            'slot_start_time' => 'datetime:H:i',
            'slot_end_time' => 'datetime:H:i',
            'deposit_amount' => 'integer',
            'captcha_score' => 'decimal:2',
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

    public function table(): BelongsTo
    {
        return $this->belongsTo(ReservationTable::class, 'reservation_table_id');
    }

    /**
     * Get full name
     */
    public function getFullNameAttribute(): string
    {
        return "{$this->first_name} {$this->last_name}";
    }

    /**
     * Get formatted time slot
     */
    public function getFormattedTimeSlotAttribute(): string
    {
        if ($this->slot_start_time && $this->slot_end_time) {
            return $this->slot_start_time->format('H:i') . ' - ' . $this->slot_end_time->format('H:i');
        }
        return $this->reservation_time ? $this->reservation_time->format('H:i') : '';
    }

    /**
     * Scope for pending reservations
     */
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    /**
     * Scope for confirmed reservations
     */
    public function scopeConfirmed($query)
    {
        return $query->where('status', 'confirmed');
    }

    /**
     * Scope for today's reservations
     */
    public function scopeToday($query)
    {
        return $query->whereDate('reservation_date', today());
    }

    /**
     * Scope for upcoming reservations
     */
    public function scopeUpcoming($query)
    {
        return $query->where('reservation_date', '>=', today())
            ->whereIn('status', ['pending', 'confirmed']);
    }

    /**
     * Scope for past reservations
     */
    public function scopePast($query)
    {
        return $query->where('reservation_date', '<', today());
    }

    /**
     * Confirm the reservation
     */
    public function confirm(): bool
    {
        $this->status = 'confirmed';
        $this->confirmed_at = now();
        return $this->save();
    }

    /**
     * Cancel the reservation
     */
    public function cancel(?string $reason = null): bool
    {
        $this->status = 'cancelled';
        $this->cancelled_at = now();
        if ($reason) {
            $this->admin_notes = ($this->admin_notes ? $this->admin_notes . "\n" : '') . "Cancellation reason: {$reason}";
        }
        return $this->save();
    }

    /**
     * Mark as completed
     */
    public function complete(): bool
    {
        $this->status = 'completed';
        $this->completed_at = now();
        return $this->save();
    }

    /**
     * Mark as no-show
     */
    public function markNoShow(): bool
    {
        $this->status = 'no_show';
        return $this->save();
    }

    /**
     * Check if reservation can be modified
     */
    public function canBeModified(): bool
    {
        return in_array($this->status, ['pending', 'confirmed']);
    }

    /**
     * Get status badge color
     */
    public function getStatusColorAttribute(): string
    {
        return match ($this->status) {
            'pending' => 'yellow',
            'confirmed' => 'green',
            'cancelled' => 'red',
            'completed' => 'blue',
            'no_show' => 'gray',
            default => 'gray',
        };
    }
}
