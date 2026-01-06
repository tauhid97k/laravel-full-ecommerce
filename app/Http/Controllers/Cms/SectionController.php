<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use App\Models\Cms\Section;
use App\Services\CmsService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SectionController extends Controller
{
    /**
     * Display sections management
     */
    public function index(Request $request): Response
    {
        $page = $request->get('page', 'home');
        
        $sections = Section::where('page', $page)
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('dashboard/cms/sections/index', [
            'sections' => $sections,
            'currentPage' => $page,
            'pages' => ['home', 'about', 'contact', 'wine-lounge'],
        ]);
    }

    /**
     * Show form for creating a new section
     */
    public function create(): Response
    {
        return Inertia::render('dashboard/cms/sections/create');
    }

    /**
     * Store a new section
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'key' => 'required|string|unique:cms_sections,key',
            'name' => 'required|string',
            'page' => 'required|string',
            'title' => 'nullable|string',
            'subtitle' => 'nullable|string',
            'description' => 'nullable|string',
            'content' => 'nullable|string',
            'image' => 'nullable|string',
            'background_image' => 'nullable|string',
            'cta_buttons' => 'nullable|array',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
            'settings' => 'nullable|array',
        ]);

        Section::create($validated);
        CmsService::clearCache();

        return redirect()->route('dashboard.cms.sections.index')
            ->with('success', 'Section created successfully.');
    }

    /**
     * Show form for editing a section
     */
    public function edit(Section $section): Response
    {
        return Inertia::render('dashboard/cms/sections/edit', [
            'section' => $section,
        ]);
    }

    /**
     * Update a section
     */
    public function update(Request $request, Section $section)
    {
        $validated = $request->validate([
            'key' => 'required|string|unique:cms_sections,key,' . $section->id,
            'name' => 'required|string',
            'page' => 'required|string',
            'title' => 'nullable|string',
            'subtitle' => 'nullable|string',
            'description' => 'nullable|string',
            'content' => 'nullable|string',
            'image' => 'nullable|string',
            'background_image' => 'nullable|string',
            'cta_buttons' => 'nullable|array',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
            'settings' => 'nullable|array',
        ]);

        $section->update($validated);
        CmsService::clearCache();

        return back()->with('success', 'Section updated successfully.');
    }

    /**
     * Delete a section
     */
    public function destroy(Section $section)
    {
        $section->delete();
        CmsService::clearCache();

        return back()->with('success', 'Section deleted successfully.');
    }
}
