<?php

namespace App\Http\Controllers;

use App\Http\Requests\EventBooking\StoreEventBookingRequest;
use App\Models\Event;
use App\Models\EventBooking;
use App\Models\User;
use App\Notifications\EventBookingConfirmation;
use App\Notifications\NewEventBooking;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class EventBookingController extends Controller
{
    /**
     * Store a new event booking.
     */
    public function store(StoreEventBookingRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $event = Event::findOrFail($validated['event_id']);

        // Check if event is available
        if (!$event->isAvailableForBooking()) {
            return back()->withErrors([
                'event' => 'This event is no longer available for booking.',
            ]);
        }

        // Check ticket availability
        if ($event->max_capacity && $event->available_tickets < $validated['number_of_tickets']) {
            return back()->withErrors([
                'number_of_tickets' => 'Not enough tickets available. Only ' . $event->available_tickets . ' tickets remaining.',
            ]);
        }

        $totalPrice = $event->price_per_ticket * $validated['number_of_tickets'];

        DB::beginTransaction();
        try {
            $booking = EventBooking::create([
                'event_id' => $event->id,
                'user_id' => Auth::id(),
                'booking_number' => EventBooking::generateBookingNumber(),
                'first_name' => $validated['first_name'],
                'last_name' => $validated['last_name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'],
                'number_of_tickets' => $validated['number_of_tickets'],
                'total_price' => $totalPrice,
                'special_notes' => $validated['special_notes'] ?? null,
                'status' => 'pending',
                'payment_status' => 'unpaid',
            ]);

            // Update event ticket counts
            if ($event->max_capacity) {
                $event->decrement('available_tickets', $validated['number_of_tickets']);
            }
            $event->increment('bookings_count');

            DB::commit();

            // Notify admins about new event booking
            $admins = User::role(['ADMIN', 'SUPER'])->get();
            foreach ($admins as $admin) {
                $admin->notify(new NewEventBooking($booking));
            }

            // Send confirmation to user if logged in
            $user = Auth::user();
            if ($user) {
                $user->notify(new EventBookingConfirmation($booking));
            }

            // Store booking in session for checkout
            session(['pending_event_booking' => $booking->id]);

            return redirect()->route('checkout.show')
                ->with('success', 'Event booking created. Please complete payment to confirm your tickets.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->withErrors([
                'error' => 'Failed to create booking. Please try again.',
            ]);
        }
    }
}
