<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Rules\ValidFileSignature;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EventController extends Controller
{
    /**
     * Display a listing of upcoming events (public).
     */
    public function index(Request $request): Response
    {
        $events = Event::query()
            ->select([
                'id', 'title', 'slug', 'short_description', 'description',
                'event_date', 'start_time', 'end_time', 'location', 'venue',
                'price_per_ticket', 'early_bird_type', 'early_bird_price',
                'early_bird_ends_at', 'early_bird_ticket_limit',
                'max_capacity', 'available_tickets',
                'status', 'is_featured', 'views_count', 'bookings_count',
            ])
            ->with(['media'])
            ->upcoming()
            ->orderBy('event_date', 'asc')
            ->orderBy('start_time', 'asc')
            ->get()
            ->map(function ($event) {
                return [
                    'id' => $event->id,
                    'title' => $event->title,
                    'slug' => $event->slug,
                    'short_description' => $event->short_description,
                    'description' => $event->description,
                    'event_date' => $event->event_date->format('Y-m-d'),
                    'start_time' => $event->start_time,
                    'end_time' => $event->end_time,
                    'location' => $event->location,
                    'venue' => $event->venue,
                    'price_per_ticket' => $event->price_per_ticket,
                    'price_per_ticket_in_ksh' => $event->price_per_ticket_in_ksh,
                    'formatted_price_per_ticket' => $event->formatted_price_per_ticket,
                    'early_bird_type' => $event->early_bird_type,
                    'early_bird_price' => $event->early_bird_price,
                    'early_bird_price_in_ksh' => $event->early_bird_price ? ($event->early_bird_price / 100) : null,
                    'early_bird_ends_at' => $event->early_bird_ends_at ? $event->early_bird_ends_at->format('Y-m-d') : null,
                    'early_bird_ticket_limit' => $event->early_bird_ticket_limit,
                    'is_early_bird_active' => $event->isEarlyBirdActive(),
                    'max_capacity' => $event->max_capacity,
                    'available_tickets' => $event->available_tickets,
                    'is_available' => $event->isAvailableForBooking(),
                    'featured_image_url' => $event->featured_image_url,
                ];
            });

        return Inertia::render('events/index', [
            'events' => $events,
        ]);
    }

    /**
     * Display the specified event (public).
     */
    public function show(Event $event): Response
    {
        $event->load(['bookings', 'media']);

        // Build SEO data
        $seo = [
            'title' => $event->meta_title ?: $event->title,
            'description' => $event->meta_description ?: str($event->description)->stripTags()->limit(160)->toString() ?: "Join us for {$event->title} at KenyaCaliforniaWines.",
            'canonical' => url("/events/{$event->slug}"),
            'ogImage' => $event->featured_image_url,
            'ogType' => 'event',
            'keywords' => "wine event, {$event->title}, wine tasting, Kenya wines",
        ];

        return Inertia::render('events/show', [
            'event' => [
                'id' => $event->id,
                'title' => $event->title,
                'slug' => $event->slug,
                'description' => $event->description,
                'short_description' => $event->short_description,
                'event_date' => $event->event_date->format('Y-m-d'),
                'start_time' => $event->start_time,
                'end_time' => $event->end_time,
                'location' => $event->location,
                'venue' => $event->venue,
                'price_per_ticket' => $event->price_per_ticket,
                'price_per_ticket_in_ksh' => $event->price_per_ticket_in_ksh,
                'formatted_price_per_ticket' => $event->formatted_price_per_ticket,
                'early_bird_type' => $event->early_bird_type,
                'early_bird_price' => $event->early_bird_price,
                'early_bird_price_in_ksh' => $event->early_bird_price ? ($event->early_bird_price / 100) : null,
                'early_bird_ends_at' => $event->early_bird_ends_at ? $event->early_bird_ends_at->format('Y-m-d') : null,
                'early_bird_ticket_limit' => $event->early_bird_ticket_limit,
                'is_early_bird_active' => $event->isEarlyBirdActive(),
                'max_capacity' => $event->max_capacity,
                'available_tickets' => $event->available_tickets,
                'is_available' => $event->isAvailableForBooking(),
                'featured_image_url' => $event->featured_image_url,
            ],
            'seo' => $seo,
        ]);
    }

    /**
     * Display a listing of events for admin dashboard.
     */
    public function dashboard(Request $request): Response
    {
        $events = Event::query()
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->get('search');
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                      ->orWhere('location', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('status'), function ($query) use ($request) {
                $query->where('status', $request->get('status'));
            })
            ->when($request->filled('featured'), function ($query) use ($request) {
                $query->where('is_featured', $request->get('featured') === 'true');
            })
            ->with(['media'])
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString()
            ->through(fn ($event) => [
                'id' => $event->id,
                'title' => $event->title,
                'slug' => $event->slug,
                'event_date' => $event->event_date->format('Y-m-d'),
                'start_time' => $event->start_time,
                'end_time' => $event->end_time,
                'location' => $event->location,
                'venue' => $event->venue,
                'price_per_ticket' => $event->price_per_ticket,
                'formatted_price_per_ticket' => $event->formatted_price_per_ticket,
                'early_bird_type' => $event->early_bird_type,
                'early_bird_price' => $event->early_bird_price,
                'early_bird_ends_at' => $event->early_bird_ends_at ? $event->early_bird_ends_at->format('Y-m-d') : null,
                'early_bird_ticket_limit' => $event->early_bird_ticket_limit,
                'max_capacity' => $event->max_capacity,
                'available_tickets' => $event->available_tickets,
                'status' => $event->status,
                'is_featured' => $event->is_featured,
                'featured_image_url' => $event->featured_image_url,
                'created_at' => $event->created_at,
            ]);

        return Inertia::render('dashboard/events/index', [
            'events' => $events,
            'filters' => [
                'search' => $request->get('search'),
                'status' => $request->get('status'),
                'featured' => $request->get('featured'),
            ],
        ]);
    }

    /**
     * Show the form for creating a new event.
     */
    public function create(): Response
    {
        return Inertia::render('dashboard/events/create');
    }

    /**
     * Store a newly created event.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:events,slug'],
            'description' => ['required', 'string'],
            'short_description' => ['nullable', 'string', 'max:500'],
            'event_date' => ['required', 'date'],
            'start_time' => ['required', 'string'],
            'end_time' => ['required', 'string'],
            'location' => ['required', 'string', 'max:255'],
            'venue' => ['nullable', 'string', 'max:255'],
            'price_per_ticket' => ['required', 'integer', 'min:0'],
            'early_bird_type' => ['nullable', 'in:none,date,quota'],
            'early_bird_price' => ['nullable', 'integer', 'min:0'],
            'early_bird_ends_at' => ['nullable', 'date'],
            'early_bird_ticket_limit' => ['nullable', 'integer', 'min:1'],
            'max_capacity' => ['nullable', 'integer', 'min:1'],
            'available_tickets' => ['nullable', 'integer', 'min:0'],
            'status' => ['required', 'in:draft,published,cancelled,completed'],
            'is_featured' => ['boolean'],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:500'],
            'featured_image' => ['nullable', 'image', 'mimes:jpeg,png,webp', 'max:5120', new ValidFileSignature(['image/jpeg', 'image/png', 'image/webp'])],
            'images' => ['nullable', 'array', 'max:10'],
            'images.*' => ['image', 'mimes:jpeg,png,webp', 'max:5120', new ValidFileSignature(['image/jpeg', 'image/png', 'image/webp'])],
        ]);

        // Validate early bird conditional fields
        if (!empty($validated['early_bird_type']) && $validated['early_bird_type'] !== 'none') {
            if ($validated['early_bird_type'] === 'date') {
                if (empty($validated['early_bird_ends_at'])) {
                    return back()->withErrors(['early_bird_ends_at' => 'End date is required when early bird type is date-based.'])->withInput();
                }
                if (!empty($validated['early_bird_ticket_limit'])) {
                    return back()->withErrors(['early_bird_ticket_limit' => 'Ticket limit should not be set when using date-based early bird.'])->withInput();
                }
            }
            if ($validated['early_bird_type'] === 'quota') {
                if (empty($validated['early_bird_ticket_limit'])) {
                    return back()->withErrors(['early_bird_ticket_limit' => 'Ticket limit is required when early bird type is quota-based.'])->withInput();
                }
                if (!empty($validated['early_bird_ends_at'])) {
                    return back()->withErrors(['early_bird_ends_at' => 'End date should not be set when using quota-based early bird.'])->withInput();
                }
            }
            if (empty($validated['early_bird_price'])) {
                return back()->withErrors(['early_bird_price' => 'Early bird price is required when early bird is enabled.'])->withInput();
            }
        }

        // Convert price to cents if provided in KShs
        if ($validated['price_per_ticket'] < 10000) {
            $validated['price_per_ticket'] = $validated['price_per_ticket'] * 100;
        }

        if (!empty($validated['early_bird_price']) && $validated['early_bird_price'] < 10000) {
            $validated['early_bird_price'] = $validated['early_bird_price'] * 100;
        }

        if (empty($validated['early_bird_type']) || $validated['early_bird_type'] === 'none') {
            $validated['early_bird_type'] = null;
            $validated['early_bird_price'] = null;
            $validated['early_bird_ends_at'] = null;
            $validated['early_bird_ticket_limit'] = null;
        }

        // Set available_tickets to max_capacity if not provided
        if (!isset($validated['available_tickets']) && isset($validated['max_capacity'])) {
            $validated['available_tickets'] = $validated['max_capacity'];
        }

        $event = Event::create($validated);

        // Handle image upload
        if ($request->hasFile('featured_image')) {
            $event->addMediaFromRequest('featured_image')
                ->toMediaCollection('featured');
        }

        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $image) {
                $event->addMedia($image)
                    ->toMediaCollection('images');
            }
        }

        return redirect()
            ->route('dashboard.events.index')
            ->with('success', 'Event created successfully.');
    }

    /**
     * Show the form for editing the specified event.
     */
    public function edit(Event $event): Response
    {
        $event->load(['media']);

        return Inertia::render('dashboard/events/edit', [
            'event' => [
                'id' => $event->id,
                'title' => $event->title,
                'slug' => $event->slug,
                'description' => $event->description,
                'short_description' => $event->short_description,
                'event_date' => $event->event_date->format('Y-m-d'),
                'start_time' => $event->start_time,
                'end_time' => $event->end_time,
                'location' => $event->location,
                'venue' => $event->venue,
                'price_per_ticket' => $event->price_per_ticket,
                'price_per_ticket_in_ksh' => $event->price_per_ticket_in_ksh,
                'max_capacity' => $event->max_capacity,
                'available_tickets' => $event->available_tickets,
                'status' => $event->status,
                'is_featured' => $event->is_featured,
                'featured_image_url' => $event->featured_image_url,
                'image_urls' => $event->getMedia('images')->map(fn($media) => $media->getUrl())->toArray(),
                'meta_title' => $event->meta_title,
                'meta_description' => $event->meta_description,
                'early_bird_type' => $event->early_bird_type,
                'early_bird_price' => $event->early_bird_price,
                'early_bird_price_in_ksh' => $event->early_bird_price ? ($event->early_bird_price / 100) : null,
                'early_bird_ends_at' => $event->early_bird_ends_at ? $event->early_bird_ends_at->format('Y-m-d') : null,
                'early_bird_ticket_limit' => $event->early_bird_ticket_limit,
            ],
        ]);
    }

    /**
     * Update the specified event.
     */
    public function update(Request $request, Event $event): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:events,slug,' . $event->id],
            'description' => ['required', 'string'],
            'short_description' => ['nullable', 'string', 'max:500'],
            'event_date' => ['required', 'date'],
            'start_time' => ['required', 'string'],
            'end_time' => ['required', 'string'],
            'location' => ['required', 'string', 'max:255'],
            'venue' => ['nullable', 'string', 'max:255'],
            'price_per_ticket' => ['required', 'numeric', 'min:0'],
            'early_bird_type' => ['nullable', 'in:none,date,quota'],
            'early_bird_price' => ['nullable', 'numeric', 'min:0'],
            'early_bird_ends_at' => ['nullable', 'date'],
            'early_bird_ticket_limit' => ['nullable', 'numeric', 'min:1'],
            'max_capacity' => ['nullable', 'numeric', 'min:1'],
            'available_tickets' => ['nullable', 'numeric', 'min:0'],
            'status' => ['required', 'in:draft,published,cancelled,completed'],
            'is_featured' => ['nullable'],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:500'],
            'featured_image' => ['nullable', 'image', 'mimes:jpeg,png,webp', 'max:5120', new ValidFileSignature(['image/jpeg', 'image/png', 'image/webp'])],
            'images' => ['nullable', 'array', 'max:10'],
            'images.*' => ['image', 'mimes:jpeg,png,webp', 'max:5120', new ValidFileSignature(['image/jpeg', 'image/png', 'image/webp'])],
        ]);

        // Validate early bird conditional fields
        if (!empty($validated['early_bird_type']) && $validated['early_bird_type'] !== 'none') {
            if ($validated['early_bird_type'] === 'date') {
                if (empty($validated['early_bird_ends_at'])) {
                    return back()->withErrors(['early_bird_ends_at' => 'End date is required when early bird type is date-based.'])->withInput();
                }
                if (!empty($validated['early_bird_ticket_limit'])) {
                    return back()->withErrors(['early_bird_ticket_limit' => 'Ticket limit should not be set when using date-based early bird.'])->withInput();
                }
            }
            if ($validated['early_bird_type'] === 'quota') {
                if (empty($validated['early_bird_ticket_limit'])) {
                    return back()->withErrors(['early_bird_ticket_limit' => 'Ticket limit is required when early bird type is quota-based.'])->withInput();
                }
                if (!empty($validated['early_bird_ends_at'])) {
                    return back()->withErrors(['early_bird_ends_at' => 'End date should not be set when using quota-based early bird.'])->withInput();
                }
            }
            if (empty($validated['early_bird_price'])) {
                return back()->withErrors(['early_bird_price' => 'Early bird price is required when early bird is enabled.'])->withInput();
            }
        }

        // Convert price to cents if provided in KShs
        if ($validated['price_per_ticket'] < 10000) {
            $validated['price_per_ticket'] = $validated['price_per_ticket'] * 100;
        }

        if (!empty($validated['early_bird_price']) && $validated['early_bird_price'] < 10000) {
            $validated['early_bird_price'] = $validated['early_bird_price'] * 100;
        }

        if (empty($validated['early_bird_type']) || $validated['early_bird_type'] === 'none') {
            $validated['early_bird_type'] = null;
            $validated['early_bird_price'] = null;
            $validated['early_bird_ends_at'] = null;
            $validated['early_bird_ticket_limit'] = null;
        }

        $event->update($validated);

        // Handle image upload
        if ($request->hasFile('featured_image')) {
            $event->clearMediaCollection('featured');
            $event->addMediaFromRequest('featured_image')
                ->toMediaCollection('featured');
        }

        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $image) {
                $event->addMedia($image)
                    ->toMediaCollection('images');
            }
        }

        return redirect()
            ->route('dashboard.events.index')
            ->with('success', 'Event updated successfully.');
    }

    /**
     * Remove the specified event.
     */
    public function destroy(Event $event): RedirectResponse
    {
        $event->delete();

        return redirect()
            ->route('dashboard.events.index')
            ->with('success', 'Event deleted successfully.');
    }
}
