<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use App\Models\Cms\Page;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LegalPageController extends Controller
{
    /**
     * Legal page slugs that are manageable
     */
    private array $legalPages = [
        'terms-and-conditions' => 'Terms & Conditions',
        'privacy-policy' => 'Privacy Policy',
        'returns-and-refunds' => 'Returns & Refunds',
        'delivery-info' => 'Delivery Information',
    ];

    /**
     * Display all legal pages for management.
     */
    public function index(): Response
    {
        $pages = Page::whereIn('slug', array_keys($this->legalPages))
            ->orderBy('sort_order')
            ->get();

        // Ensure all legal pages exist
        foreach ($this->legalPages as $slug => $title) {
            if (!$pages->contains('slug', $slug)) {
                $pages->push(new Page([
                    'slug' => $slug,
                    'title' => $title,
                    'content' => '',
                    'is_active' => false,
                ]));
            }
        }

        return Inertia::render('dashboard/cms/legal-pages/index', [
            'pages' => $pages->map(fn($page) => [
                'id' => $page->id,
                'slug' => $page->slug,
                'title' => $page->title,
                'content' => $page->content,
                'is_active' => $page->is_active,
                'updated_at' => $page->updated_at?->format('M d, Y H:i'),
            ]),
            'pageLabels' => $this->legalPages,
        ]);
    }

    /**
     * Show the form for editing a legal page.
     */
    public function edit(string $slug): Response
    {
        if (!array_key_exists($slug, $this->legalPages)) {
            abort(404);
        }

        $page = Page::where('slug', $slug)->first();

        if (!$page) {
            $page = new Page([
                'slug' => $slug,
                'title' => $this->legalPages[$slug],
                'content' => '',
                'is_active' => true,
            ]);
        }

        return Inertia::render('dashboard/cms/legal-pages/edit', [
            'page' => [
                'id' => $page->id,
                'slug' => $page->slug,
                'title' => $page->title,
                'content' => $page->content,
                'is_active' => $page->is_active,
            ],
            'pageLabel' => $this->legalPages[$slug],
        ]);
    }

    /**
     * Update the specified legal page.
     */
    public function update(Request $request, string $slug)
    {
        if (!array_key_exists($slug, $this->legalPages)) {
            abort(404);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['required', 'string'],
            'is_active' => ['nullable'],
        ]);

        $page = Page::where('slug', $slug)->first();

        if ($page) {
            $page->update([
                'title' => $validated['title'],
                'content' => $validated['content'],
                'is_active' => $request->boolean('is_active'),
            ]);
        } else {
            Page::create([
                'slug' => $slug,
                'title' => $validated['title'],
                'content' => $validated['content'],
                'is_active' => $request->boolean('is_active'),
            ]);
        }

        return redirect()
            ->route('cms.legal-pages.index')
            ->with('success', 'Page updated successfully.');
    }
}
