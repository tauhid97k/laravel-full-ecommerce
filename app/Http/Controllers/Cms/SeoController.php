<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use App\Models\Cms\PageSeo;
use App\Services\CmsService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SeoController extends Controller
{
    /**
     * Display SEO management
     */
    public function index(): Response
    {
        $seoPages = PageSeo::orderBy('page_identifier')->get();

        return Inertia::render('dashboard/cms/seo/index', [
            'seoPages' => $seoPages,
        ]);
    }

    /**
     * Show form for creating/editing SEO for a page
     */
    public function edit(string $pageIdentifier): Response
    {
        $seo = PageSeo::getOrCreateForPage($pageIdentifier);

        return Inertia::render('dashboard/cms/seo/edit', [
            'seo' => $seo,
            'pageIdentifier' => $pageIdentifier,
        ]);
    }

    /**
     * Update SEO for a page
     */
    public function update(Request $request, string $pageIdentifier)
    {
        $validated = $request->validate([
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:500',
            'meta_keywords' => 'nullable|string|max:500',
            'canonical_url' => 'nullable|url|max:500',
            'og_title' => 'nullable|string|max:255',
            'og_description' => 'nullable|string|max:500',
            'og_image' => 'nullable|string|max:500',
            'og_type' => 'nullable|string|max:50',
            'twitter_card' => 'nullable|string|max:50',
            'twitter_title' => 'nullable|string|max:255',
            'twitter_description' => 'nullable|string|max:500',
            'twitter_image' => 'nullable|string|max:500',
            'robots' => 'nullable|string|max:100',
        ]);

        $seo = PageSeo::getOrCreateForPage($pageIdentifier);
        $seo->update($validated);
        CmsService::clearCache();

        return back()->with('success', 'SEO settings updated successfully.');
    }
}
