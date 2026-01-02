<?php

namespace App\Http\Controllers;

use App\Models\Testimonial;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TestimonialController extends Controller
{
    /**
     * Display a listing of testimonials (public API).
     */
    public function index(): \Illuminate\Http\JsonResponse
    {
        $testimonials = Testimonial::published()
            ->ordered()
            ->get()
            ->map(function ($testimonial) {
                return [
                    'id' => $testimonial->id,
                    'name' => $testimonial->name,
                    'text' => $testimonial->text,
                    'location' => $testimonial->location,
                    'avatar' => $testimonial->avatar,
                    'rating' => $testimonial->rating,
                ];
            });

        return response()->json($testimonials);
    }

    /**
     * Display a listing of testimonials for admin dashboard.
     */
    public function dashboard(Request $request): Response
    {
        $testimonials = Testimonial::query()
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->get('search');
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('text', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('status'), function ($query) use ($request) {
                if ($request->get('status') === 'published') {
                    $query->where('is_published', true);
                } elseif ($request->get('status') === 'draft') {
                    $query->where('is_published', false);
                }
            })
            ->ordered()
            ->paginate(15)
            ->withQueryString()
            ->through(fn ($testimonial) => [
                'id' => $testimonial->id,
                'name' => $testimonial->name,
                'text' => $testimonial->text,
                'location' => $testimonial->location,
                'avatar' => $testimonial->avatar,
                'rating' => $testimonial->rating,
                'is_published' => $testimonial->is_published,
                'sort_order' => $testimonial->sort_order,
                'created_at' => $testimonial->created_at,
            ]);

        return Inertia::render('dashboard/testimonials/index', [
            'testimonials' => $testimonials,
            'filters' => [
                'search' => $request->get('search'),
                'status' => $request->get('status'),
            ],
        ]);
    }

    /**
     * Show the form for creating a new testimonial.
     */
    public function create(): Response
    {
        return Inertia::render('dashboard/testimonials/create');
    }

    /**
     * Store a newly created testimonial.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'text' => ['required', 'string', 'max:1000'],
            'location' => ['nullable', 'string', 'max:255'],
            'avatar' => ['nullable', 'url', 'max:500'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'is_published' => ['boolean'],
            'sort_order' => ['integer', 'min:0'],
        ]);

        Testimonial::create([
            'name' => $validated['name'],
            'text' => $validated['text'],
            'location' => $validated['location'] ?? null,
            'avatar' => $validated['avatar'] ?? null,
            'rating' => $validated['rating'],
            'is_published' => $validated['is_published'] ?? true,
            'sort_order' => $validated['sort_order'] ?? 0,
        ]);

        return redirect()
            ->route('testimonials.dashboard')
            ->with('success', 'Testimonial created successfully.');
    }

    /**
     * Show the form for editing the specified testimonial.
     */
    public function edit(Testimonial $testimonial): Response
    {
        return Inertia::render('dashboard/testimonials/edit', [
            'testimonial' => [
                'id' => $testimonial->id,
                'name' => $testimonial->name,
                'text' => $testimonial->text,
                'location' => $testimonial->location,
                'avatar' => $testimonial->avatar,
                'rating' => $testimonial->rating,
                'is_published' => $testimonial->is_published,
                'sort_order' => $testimonial->sort_order,
            ],
        ]);
    }

    /**
     * Update the specified testimonial.
     */
    public function update(Request $request, Testimonial $testimonial): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'text' => ['required', 'string', 'max:1000'],
            'location' => ['nullable', 'string', 'max:255'],
            'avatar' => ['nullable', 'url', 'max:500'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'is_published' => ['boolean'],
            'sort_order' => ['integer', 'min:0'],
        ]);

        $testimonial->update([
            'name' => $validated['name'],
            'text' => $validated['text'],
            'location' => $validated['location'] ?? null,
            'avatar' => $validated['avatar'] ?? null,
            'rating' => $validated['rating'],
            'is_published' => $validated['is_published'] ?? true,
            'sort_order' => $validated['sort_order'] ?? 0,
        ]);

        return redirect()
            ->route('testimonials.dashboard')
            ->with('success', 'Testimonial updated successfully.');
    }

    /**
     * Remove the specified testimonial.
     */
    public function destroy(Testimonial $testimonial): RedirectResponse
    {
        $testimonial->delete();

        return redirect()
            ->route('testimonials.dashboard')
            ->with('success', 'Testimonial deleted successfully.');
    }
}
