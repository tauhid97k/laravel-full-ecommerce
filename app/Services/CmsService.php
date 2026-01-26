<?php

namespace App\Services;

use App\Models\Cms\Setting;
use App\Models\Cms\Page;
use App\Models\Cms\Section;
use App\Models\Cms\Menu;
use App\Models\Cms\Faq;
use App\Models\Cms\PageSeo;
use Illuminate\Support\Facades\Cache;

class CmsService
{
    /**
     * Get all CMS data for frontend
     */
    public static function getCmsData(): array
    {
        try {
            return Cache::remember('cms_data', 3600, function () {
                return [
                    'settings' => self::getSettings(),
                    'menus' => self::getMenus(),
                    'sections' => self::getSections(),
                    'faqs' => self::getFaqs(),
                ];
            });
        } catch (\Exception $e) {
            // If tables don't exist yet, return empty data
            \Log::warning('CMS data not available: ' . $e->getMessage());
            return [
                'settings' => [],
                'menus' => [],
                'sections' => [],
                'faqs' => [],
            ];
        }
    }

    /**
     * Get all settings
     */
    public static function getSettings(): array
    {
        return Setting::allAsArray();
    }

    /**
     * Get a specific setting
     */
    public static function getSetting(string $key, $default = null)
    {
        return Setting::get($key, $default);
    }

    /**
     * Get settings by group
     */
    public static function getSettingsByGroup(string $group): array
    {
        return Setting::getByGroup($group);
    }

    /**
     * Get all menus with items
     */
    public static function getMenus(): array
    {
        $menus = Menu::where('is_active', true)
            ->with(['items' => function ($query) {
                $query->whereNull('parent_id')
                    ->where('is_active', true)
                    ->with('children')
                    ->orderBy('sort_order');
            }])
            ->get();

        $result = [];
        foreach ($menus as $menu) {
            $result[$menu->location] = [
                'name' => $menu->name,
                'items' => self::formatMenuItems($menu->items),
            ];
        }

        return $result;
    }

    /**
     * Format menu items recursively
     */
    private static function formatMenuItems($items): array
    {
        return $items->map(function ($item) {
            $formatted = [
                'id' => $item->id,
                'label' => $item->label,
                'url' => $item->final_url,
                'icon' => $item->icon,
                'open_in_new_tab' => $item->open_in_new_tab,
            ];

            if ($item->children->count() > 0) {
                $formatted['children'] = self::formatMenuItems($item->children);
            }

            return $formatted;
        })->toArray();
    }

    /**
     * Get sections for a page
     */
    public static function getSections(string $page = 'home'): array
    {
        $sections = Section::where('page', $page)
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        return $sections->map(function ($section) {
            // Handle content - if it's a string, try to decode it
            $content = $section->content;
            if (is_string($content) && !empty($content)) {
                // Check if it's HTML or JSON
                if (strpos($content, '<') === false) {
                    // Likely JSON, try to decode
                    $decoded = json_decode($content, true);
                    if (json_last_error() === JSON_ERROR_NONE) {
                        $content = $decoded;
                    }
                }
            }

            $image = $section->image;
            if (is_string($image) && $image !== '') {
                if (!str_starts_with($image, 'http') && !str_starts_with($image, '/storage/')) {
                    $image = asset('storage/' . ltrim($image, '/'));
                }
            } else {
                $image = null;
            }

            $backgroundImage = $section->background_image;
            if (is_string($backgroundImage) && $backgroundImage !== '') {
                if (!str_starts_with($backgroundImage, 'http') && !str_starts_with($backgroundImage, '/storage/')) {
                    $backgroundImage = asset('storage/' . ltrim($backgroundImage, '/'));
                }
            } else {
                $backgroundImage = null;
            }

            return [
                'key' => $section->key,
                'name' => $section->name,
                'title' => $section->title,
                'subtitle' => $section->subtitle,
                'description' => $section->description,
                'content' => $content,
                'image' => $image,
                'background_image' => $backgroundImage,
                'cta_buttons' => $section->cta_buttons ?? [],
                'settings' => $section->settings ?? [],
            ];
        })->keyBy('key')->toArray();
    }

    /**
     * Get a specific section
     */
    public static function getSection(string $key, string $page = 'home'): ?array
    {
        $section = Section::findByKey($key, $page);

        if (!$section) {
            return null;
        }

        $image = $section->image;
        if (is_string($image) && $image !== '') {
            if (!str_starts_with($image, 'http') && !str_starts_with($image, '/storage/')) {
                $image = asset('storage/' . ltrim($image, '/'));
            }
        } else {
            $image = null;
        }

        $backgroundImage = $section->background_image;
        if (is_string($backgroundImage) && $backgroundImage !== '') {
            if (!str_starts_with($backgroundImage, 'http') && !str_starts_with($backgroundImage, '/storage/')) {
                $backgroundImage = asset('storage/' . ltrim($backgroundImage, '/'));
            }
        } else {
            $backgroundImage = null;
        }

        return [
            'key' => $section->key,
            'name' => $section->name,
            'title' => $section->title,
            'subtitle' => $section->subtitle,
            'description' => $section->description,
            'content' => $section->content,
            'image' => $image,
            'background_image' => $backgroundImage,
            'cta_buttons' => $section->cta_buttons ?? [],
            'settings' => $section->settings ?? [],
        ];
    }

    /**
     * Get active FAQs
     */
    public static function getFaqs(): array
    {
        return Faq::getActive()->map(function ($faq) {
            return [
                'id' => $faq->id,
                'question' => $faq->question,
                'answer' => $faq->answer,
                'category' => $faq->category,
            ];
        })->toArray();
    }

    /**
     * Get SEO data for a page
     */
    public static function getSeoData(string $pageIdentifier): array
    {
        $seo = PageSeo::getForPage($pageIdentifier);

        if (!$seo) {
            // Return default SEO from settings
            return [
                'meta_title' => Setting::get('seo_default_title', config('app.name')),
                'meta_description' => Setting::get('seo_default_description', ''),
                'meta_keywords' => Setting::get('seo_default_keywords', ''),
                'og_image' => Setting::get('seo_default_og_image'),
            ];
        }

        return [
            'meta_title' => $seo->getMetaTitleWithFallback(),
            'meta_description' => $seo->getMetaDescriptionWithFallback(),
            'meta_keywords' => $seo->meta_keywords ?? Setting::get('seo_default_keywords', ''),
            'canonical_url' => $seo->canonical_url,
            'og_title' => $seo->og_title ?? $seo->getMetaTitleWithFallback(),
            'og_description' => $seo->og_description ?? $seo->getMetaDescriptionWithFallback(),
            'og_image' => $seo->getOgImageWithFallback(),
            'og_type' => $seo->og_type,
            'twitter_card' => $seo->twitter_card,
            'twitter_title' => $seo->twitter_title ?? $seo->getMetaTitleWithFallback(),
            'twitter_description' => $seo->twitter_description ?? $seo->getMetaDescriptionWithFallback(),
            'twitter_image' => $seo->twitter_image ?? $seo->getOgImageWithFallback(),
            'robots' => $seo->robots ?? Setting::get('seo_default_robots', 'index, follow'),
        ];
    }

    /**
     * Clear CMS cache
     */
    public static function clearCache(): void
    {
        Cache::forget('cms_data');
    }
}

