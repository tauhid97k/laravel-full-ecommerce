<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class GiftCardProduct extends Model implements HasMedia
{
    use HasFactory, SoftDeletes, InteractsWithMedia;

    protected $fillable = [
        'name',
        'slug',
        'description',
        'amount',
        'status',
        'published_at',
        'sales_count',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'sales_count' => 'integer',
            'sort_order' => 'integer',
            'published_at' => 'datetime',
        ];
    }

    // ==================== BOOT ====================

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($giftCardProduct) {
            if (empty($giftCardProduct->slug)) {
                $giftCardProduct->slug = Str::slug($giftCardProduct->name);
            }
        });
    }

    // ==================== MEDIA ====================

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('images')
            ->acceptsMimeTypes(['image/jpeg', 'image/png', 'image/webp']);

        $this->addMediaCollection('featured')
            ->singleFile()
            ->acceptsMimeTypes(['image/jpeg', 'image/png', 'image/webp']);
    }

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

    // ==================== PRICE ACCESSORS ====================

    public function getAmountInKshsAttribute(): float
    {
        return $this->amount / 100;
    }

    public function getFormattedAmountAttribute(): string
    {
        return 'KShs ' . number_format($this->amount_in_kshs, 2);
    }

    public function getFormattedPriceAttribute(): string
    {
        return $this->formatted_amount;
    }

    // ==================== IMAGE ACCESSORS ====================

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

        return null;
    }

    public function getImageUrlsAttribute(): array
    {
        return $this->getMedia('images')->map(fn($media) => $media->getUrl())->toArray();
    }

    // ==================== STATUS HELPERS ====================

    public function isPublished(): bool
    {
        return $this->status === 'published'
            && $this->published_at
            && $this->published_at->isPast();
    }

    public function isVisible(): bool
    {
        return $this->isPublished();
    }

    // ==================== SCOPES ====================

    public function scopePublished($query)
    {
        return $query->where('status', 'published')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now());
    }

    public function scopeVisible($query)
    {
        return $query->published();
    }

    public function scopeOrdered($query)
    {
        return $query->orderBy('sort_order')->orderBy('amount');
    }

    // ==================== FORMATTING ====================

    public function formatForFrontend(): self
    {
        $this->setAttribute('formatted_price', $this->formatted_price);
        $this->setAttribute('formatted_amount', $this->formatted_amount);
        $this->setAttribute('featured_image_url', $this->featured_image_url);
        $this->setAttribute('amount_value', $this->amount_in_kshs);

        return $this;
    }

    public function formatForDetail(): self
    {
        $this->formatForFrontend();
        $this->setAttribute('image_urls', $this->image_urls);
        $this->setAttribute('description_html', $this->description);

        return $this;
    }

    // ==================== STATIC METHODS ====================

    public static function getVisibleGiftCards(int $limit = 20)
    {
        return static::query()
            ->with(['media'])
            ->visible()
            ->ordered()
            ->limit($limit)
            ->get()
            ->each->formatForFrontend();
    }

    // ==================== ROUTE KEY ====================

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
