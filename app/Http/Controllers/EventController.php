<?php

namespace App\Http\Controllers;

use App\Models\Event;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EventController extends Controller
{
    /**
     * Display a listing of upcoming events.
     */
    public function index(Request $request): Response
    {
        $events = Event::query()
            ->select([
                'id', 'title', 'slug', 'short_description', 'description',
                'event_date', 'start_time', 'end_time', 'location', 'venue',
                'price_per_ticket', 'max_capacity', 'available_tickets',
                'status', 'is_featured', 'views_count', 'bookings_count',
            ])
            ->upcoming()
            ->orderBy('event_date', 'asc')
            ->orderBy('start_time', 'asc')
            ->limit($request->get('limit', 10))
            ->get()
            ->map(function ($event) {
                $event->formatted_price_per_ticket = $event->formatted_price_per_ticket;
                $event->price_per_ticket_in_ksh = $event->price_per_ticket_in_ksh;
                $event->is_available = $event->isAvailableForBooking();
                return $event;
            });

        return Inertia::render('events/index', [
            'events' => $events,
        ]);
    }

    /**
     * Display the specified event.
     */
    public function show(Event $event): Response
    {
        $event->load(['bookings']);

        $event->formatted_price_per_ticket = $event->formatted_price_per_ticket;
        $event->price_per_ticket_in_ksh = $event->price_per_ticket_in_ksh;
        $event->is_available = $event->isAvailableForBooking();

        return Inertia::render('events/show', [
            'event' => $event,
        ]);
    }
}
