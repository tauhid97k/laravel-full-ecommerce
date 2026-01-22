<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use App\Models\Cms\Faq;
use App\Services\CmsService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FaqController extends Controller
{
    /**
     * Display FAQs management
     */
    public function index(): Response
    {
        $faqs = Faq::orderBy('sort_order')->get();

        return Inertia::render('dashboard/cms/faqs/index', [
            'faqs' => $faqs,
        ]);
    }

    /**
     * Show create FAQ form
     */
    public function create(): Response
    {
        return Inertia::render('dashboard/cms/faqs/create');
    }

    /**
     * Store a new FAQ
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'question' => 'required|string|max:500',
            'answer' => 'required|string',
            'category' => 'nullable|string|max:100',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ]);

        Faq::create($validated);
        CmsService::clearCache();

        return back()->with('success', 'FAQ created successfully.');
    }

    /**
     * Show edit FAQ form
     */
    public function edit(Faq $faq): Response
    {
        return Inertia::render('dashboard/cms/faqs/edit', [
            'faq' => $faq,
        ]);
    }

    /**
     * Update a FAQ
     */
    public function update(Request $request, Faq $faq)
    {
        $validated = $request->validate([
            'question' => 'required|string|max:500',
            'answer' => 'required|string',
            'category' => 'nullable|string|max:100',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ]);

        $faq->update($validated);
        CmsService::clearCache();

        return back()->with('success', 'FAQ updated successfully.');
    }

    /**
     * Delete a FAQ
     */
    public function destroy(Faq $faq)
    {
        $faq->delete();
        CmsService::clearCache();

        return back()->with('success', 'FAQ deleted successfully.');
    }
}
