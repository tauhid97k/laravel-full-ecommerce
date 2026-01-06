<?php

namespace App\Models\Cms;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PageSeo extends Model
{
    use HasFactory;

    protected $table = 'cms_page_seo';

    protected $fillable = [
        'page_identifier',
        'meta_title',
        'meta_description',
        'meta_keywords',
        'canonical_url',
        'og_title',
        'og_description',
        'og_image',
        'og_type',
        'twitter_card',
        'twitter_title',
        'twitter_description',
        'twitter_image',
        'robots',
    ];

    /**
     * Get SEO data for a page identifier
     */
    public static function getForPage(string $identifier): ?self
    {
        return static::where('page_identifier', $identifier)->first();
    }

    /**
     * Get or create SEO data for a page
     */
    public static function getOrCreateForPage(string $identifier): self
    {
        return static::firstOrCreate(
            ['page_identifier' => $identifier],
            [
                'og_type' => 'website',
                'twitter_card' => 'summary_large_image',
            ]
        );
    }

    /**
     * Get meta title with fallback
     */
    public function getMetaTitleWithFallback(?string $fallback = null): string
    {
        return $this->meta_title ?? $fallback ?? Setting::get('seo_default_title', config('app.name'));
    }

    /**
     * Get meta description with fallback
     */
    public function getMetaDescriptionWithFallback(?string $fallback = null): string
    {
        return $this->meta_description ?? $fallback ?? Setting::get('seo_default_description', '');
    }

    /**
     * Get OG image with fallback
     */
    public function getOgImageWithFallback(): ?string
    {
        return $this->og_image ?? Setting::get('seo_default_og_image');
    }
}
