<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class Event extends Model implements HasMedia
{
    use HasFactory, SoftDeletes, InteractsWithMedia;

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
        'early_bird_type',
        'early_bird_price',
        'early_bird_ends_at',
        'early_bird_ticket_limit',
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
            'early_bird_price' => 'integer',
            'early_bird_ends_at' => 'date',
            'early_bird_ticket_limit' => 'integer',
            'is_featured' => 'boolean',
        ];
    }

    /**
     * Check if early bird is configured and currently active.
     */
    public function isEarlyBirdActive(): bool
    {
        if (!$this->early_bird_type || !$this->early_bird_price) {
            return false;
        }

        if ($this->early_bird_type === 'date') {
            if (!$this->early_bird_ends_at) {
                return false;
            }

            return now()->toDateString() <= $this->early_bird_ends_at->toDateString();
        }

        if ($this->early_bird_type === 'quota') {
            return (int)($this->early_bird_ticket_limit ?? 0) > 0;
        }

        return false;
    }

    /**
     * Get effective price per ticket in cents for a given pricing tier.
     */
    public function getTicketPriceForTier(string $tier = 'regular'): int
    {
        if ($tier === 'early_bird' && $this->early_bird_price) {
            return (int)$this->early_bird_price;
        }

        return (int)$this->price_per_ticket;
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

    /**
     * Register media collections
     */
    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('images')
            ->acceptsMimeTypes(['image/jpeg', 'image/png', 'image/webp']);

        $this->addMediaCollection('featured')
            ->singleFile()
            ->acceptsMimeTypes(['image/jpeg', 'image/png', 'image/webp']);
    }

    /**
     * Register media conversions
     */
    public function registerMediaConversions(?Media $media = null): void
    {
        $this->addMediaConversion('thumb')
            ->width(300)
            ->height(300)
            ->sharpen(10);

        $this->addMediaConversion('medium')
            ->width(600)
            ->height(600);

        $this->addMediaConversion('large')
            ->width(1200)
            ->height(1200);
    }

    /**
     * Get featured image URL
     */
    public function getFeaturedImageUrlAttribute(): ?string
    {
        $featured = $this->getFirstMedia('featured');
        if ($featured) {
            return $featured->getUrl();
        }

        $firstImage = $this->getFirstMedia('images');
        if ($firstImage) {
            return $firstImage->getUrl();
        }

        // Fallback to slug-based image in public folder
        $imagePath = public_path("images/events/{$this->slug}.png");
        if (file_exists($imagePath)) {
            return "/images/events/{$this->slug}.png";
        }

        return null;
    }
}
