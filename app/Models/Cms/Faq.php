<?php

namespace App\Models\Cms;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Faq extends Model
{
    use HasFactory;

    protected $table = 'cms_faqs';

    protected $fillable = [
        'question',
        'answer',
        'category',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Scope: Active FAQs
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope: By category
     */
    public function scopeByCategory($query, string $category)
    {
        return $query->where('category', $category);
    }

    /**
     * Get all active FAQs ordered
     */
    public static function getActive(): \Illuminate\Database\Eloquent\Collection
    {
        return static::active()->orderBy('sort_order')->get();
    }

    /**
     * Get FAQs grouped by category
     */
    public static function getGroupedByCategory(): array
    {
        return static::active()
            ->orderBy('sort_order')
            ->get()
            ->groupBy('category')
            ->toArray();
    }
}
