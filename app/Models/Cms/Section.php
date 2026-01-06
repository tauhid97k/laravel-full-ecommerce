<?php

namespace App\Models\Cms;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Section extends Model
{
    use HasFactory;

    protected $table = 'cms_sections';

    protected $fillable = [
        'key',
        'name',
        'page',
        'title',
        'subtitle',
        'description',
        'content',
        'image',
        'background_image',
        'cta_buttons',
        'is_active',
        'sort_order',
        'settings',
    ];

    protected $casts = [
        'cta_buttons' => 'array',
        'settings' => 'array',
        'is_active' => 'boolean',
    ];

    /**
     * Get section by key
     */
    public static function findByKey(string $key, string $page = 'home'): ?self
    {
        return static::where('key', $key)
            ->where('page', $page)
            ->where('is_active', true)
            ->first();
    }

    /**
     * Get all active sections for a page
     */
    public static function getByPage(string $page): \Illuminate\Database\Eloquent\Collection
    {
        return static::where('page', $page)
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();
    }

    /**
     * Scope: Active sections
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
