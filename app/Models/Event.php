<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Event extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'title',
        'slug',
        'description',
        'short_description',
        'event_date',
        'start_time',
        'end_time',
        'location',
        'venue',
        'price_per_ticket',
        'max_capacity',
        'available_tickets',
        'status',
        'is_featured',
        'views_count',
        'bookings_count',
        'meta_title',
        'meta_description',
    ];

    protected function casts(): array
    {
        return [
            'event_date' => 'date',
            'start_time' => 'string', // Store as time string, not datetime
            'end_time' => 'string', // Store as time string, not datetime
            'price_per_ticket' => 'integer',
            'is_featured' => 'boolean',
        ];
    }

    /**
     * Boot method to auto-generate slug
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($event) {
            if (empty($event->slug)) {
                $event->slug = Str::slug($event->title);
            }
        });
    }

    /**
     * Get price per ticket in KShs
     */
    public function getPricePerTicketInKshAttribute(): float
    {
        return $this->price_per_ticket / 100;
    }

    /**
     * Get formatted price per ticket
     */
    public function getFormattedPricePerTicketAttribute(): string
    {
        return 'KShs ' . number_format($this->price_per_ticket_in_ksh, 2);
    }

    /**
     * Check if event is available for booking
     */
    public function isAvailableForBooking(): bool
    {
        if ($this->status !== 'published') {
            return false;
        }

        if ($this->event_date < now()->toDateString()) {
            return false;
        }

        if ($this->max_capacity && $this->available_tickets <= 0) {
            return false;
        }

        return true;
    }

    /**
     * Check if event is upcoming
     */
    public function isUpcoming(): bool
    {
        return $this->event_date >= now()->toDateString() && $this->status === 'published';
    }

    /**
     * Relationships
     */
    public function bookings(): HasMany
    {
        return $this->hasMany(EventBooking::class);
    }

    /**
     * Scope for published events
     */
    public function scopePublished($query)
    {
        return $query->where('status', 'published');
    }

    /**
     * Scope for upcoming events
     */
    public function scopeUpcoming($query)
    {
        return $query->where('status', 'published')
            ->whereDate('event_date', '>=', now()->toDateString());
    }

    /**
     * Scope for featured events
     */
    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }
}
