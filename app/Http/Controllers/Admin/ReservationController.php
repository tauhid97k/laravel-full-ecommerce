<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ReservationBlockedDate;
use App\Models\ReservationSetting;
use App\Models\ReservationTable;
use App\Models\TableReservation;
use App\Notifications\ReservationStatusUpdated;
use App\Services\ReservationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReservationController extends Controller
{
    public function __construct(
        protected ReservationService $reservationService
    ) {}

    /**
     * Display reservation dashboard/list
     */
    public function index(Request $request): Response
    {
        $query = TableReservation::with(['user', 'table'])
            ->orderBy('reservation_date', 'desc')
            ->orderBy('slot_start_time', 'asc');

        // Filter by status
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Filter by date range
        if ($request->filled('date_from')) {
            $query->whereDate('reservation_date', '>=', $request->date_from);
        }
        if ($request->filled('date_to')) {
            $query->whereDate('reservation_date', '<=', $request->date_to);
        }

        // Filter by search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('reservation_number', 'like', "%{$search}%")
                    ->orWhere('first_name', 'like', "%{$search}%")
                    ->orWhere('last_name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $reservations = $query->paginate(20)->withQueryString();

        // Add computed properties
        $reservations->through(function ($reservation) {
            $reservation->full_name = $reservation->full_name;
            $reservation->formatted_time_slot = $reservation->formatted_time_slot;
            $reservation->status_color = $reservation->status_color;
            $reservation->formatted_date = $reservation->reservation_date->format('D, M j, Y');
            return $reservation;
        });

        return Inertia::render('dashboard/reservations/index', [
            'reservations' => $reservations,
            'statistics' => $this->reservationService->getStatistics(),
            'filters' => [
                'status' => $request->status ?? '',
                'date_from' => $request->date_from ?? '',
                'date_to' => $request->date_to ?? '',
                'search' => $request->search ?? '',
            ],
        ]);
    }

    /**
     * Show a single reservation
     */
    public function show(TableReservation $reservation): Response
    {
        $reservation->load(['user', 'table', 'order']);

        return Inertia::render('dashboard/reservations/show', [
            'reservation' => [
                ...$reservation->toArray(),
                'full_name' => $reservation->full_name,
                'formatted_time_slot' => $reservation->formatted_time_slot,
                'status_color' => $reservation->status_color,
                'formatted_date' => $reservation->reservation_date->format('l, F j, Y'),
                'can_be_modified' => $reservation->canBeModified(),
            ],
            'tables' => ReservationTable::active()->ordered()->get(),
        ]);
    }

    /**
     * Confirm a reservation
     */
    public function confirm(TableReservation $reservation): RedirectResponse
    {
        if (!$reservation->canBeModified()) {
            return back()->with('error', 'This reservation cannot be modified.');
        }

        $previousStatus = $reservation->status;

        // Auto-assign table if not already assigned
        if (!$reservation->reservation_table_id) {
            $this->reservationService->assignTable($reservation);
        }

        $reservation->confirm();

        // Notify customer about confirmation
        $this->notifyCustomer($reservation, $previousStatus);

        return back()->with('success', 'Reservation confirmed successfully.');
    }

    /**
     * Cancel a reservation
     */
    public function cancel(Request $request, TableReservation $reservation): RedirectResponse
    {
        if (!$reservation->canBeModified()) {
            return back()->with('error', 'This reservation cannot be modified.');
        }

        $previousStatus = $reservation->status;

        $reservation->cancel($request->reason);

        // Notify customer about cancellation
        $this->notifyCustomer($reservation, $previousStatus);

        return back()->with('success', 'Reservation cancelled.');
    }

    /**
     * Mark reservation as completed
     */
    public function complete(TableReservation $reservation): RedirectResponse
    {
        $previousStatus = $reservation->status;

        $reservation->complete();

        // Notify customer about completion
        $this->notifyCustomer($reservation, $previousStatus);

        return back()->with('success', 'Reservation marked as completed.');
    }

    /**
     * Mark reservation as no-show
     */
    public function noShow(TableReservation $reservation): RedirectResponse
    {
        $previousStatus = $reservation->status;

        $reservation->markNoShow();

        // Notify customer about no-show status
        $this->notifyCustomer($reservation, $previousStatus);

        return back()->with('success', 'Reservation marked as no-show.');
    }

    /**
     * Assign a table to a reservation
     */
    public function assignTable(Request $request, TableReservation $reservation): RedirectResponse
    {
        $validated = $request->validate([
            'table_id' => 'required|exists:reservation_tables,id',
        ]);

        $table = ReservationTable::find($validated['table_id']);

        // Verify table is available
        if (!$table->isAvailable(
            $reservation->reservation_date->format('Y-m-d'),
            $reservation->slot_start_time,
            $reservation->slot_end_time,
            $reservation->id
        )) {
            return back()->with('error', 'This table is not available for the selected time slot.');
        }

        $reservation->update(['reservation_table_id' => $table->id]);

        return back()->with('success', "Table '{$table->name}' assigned successfully.");
    }

    /**
     * Update admin notes
     */
    public function updateNotes(Request $request, TableReservation $reservation): RedirectResponse
    {
        $validated = $request->validate([
            'admin_notes' => 'nullable|string|max:5000',
        ]);

        $reservation->update(['admin_notes' => $validated['admin_notes']]);

        return back()->with('success', 'Notes updated successfully.');
    }

    /**
     * Create manual reservation (walk-in or phone)
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'required|string|max:20',
            'reservation_date' => 'required|date|after_or_equal:today',
            'slot_start_time' => 'required|date_format:H:i',
            'slot_end_time' => 'required|date_format:H:i|after:slot_start_time',
            'number_of_guests' => 'required|integer|min:1|max:50',
            'occasion' => 'nullable|string|max:100',
            'special_notes' => 'nullable|string|max:2000',
            'source' => 'required|in:phone,walk-in',
            'table_id' => 'nullable|exists:reservation_tables,id',
            'status' => 'required|in:pending,confirmed',
        ]);

        $reservation = TableReservation::create([
            'reservation_number' => TableReservation::generateReservationNumber(),
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'reservation_date' => $validated['reservation_date'],
            'reservation_time' => $validated['slot_start_time'],
            'slot_start_time' => $validated['slot_start_time'],
            'slot_end_time' => $validated['slot_end_time'],
            'number_of_guests' => $validated['number_of_guests'],
            'occasion' => $validated['occasion'] ?? null,
            'special_notes' => $validated['special_notes'] ?? null,
            'source' => $validated['source'],
            'reservation_table_id' => $validated['table_id'] ?? null,
            'status' => $validated['status'],
            'confirmed_at' => $validated['status'] === 'confirmed' ? now() : null,
        ]);

        // Auto-assign table if not specified and status is confirmed
        if (!$reservation->reservation_table_id && $validated['status'] === 'confirmed') {
            $this->reservationService->assignTable($reservation);
        }

        return redirect()->route('reservations.show', $reservation)
            ->with('success', 'Reservation created successfully.');
    }

    /**
     * Show create form for manual reservation
     */
    public function create(): Response
    {
        return Inertia::render('dashboard/reservations/create', [
            'tables' => ReservationTable::active()->ordered()->get(),
            'guestOptions' => $this->reservationService->getGuestOptions(),
            'occasionOptions' => $this->reservationService->getOccasionOptions(),
        ]);
    }

    /**
     * Notify customer about reservation status update
     */
    private function notifyCustomer(TableReservation $reservation, string $previousStatus): void
    {
        // Notify logged-in user if they have an account
        if ($reservation->user) {
            $reservation->user->notify(new ReservationStatusUpdated($reservation, $previousStatus));
        } else {
            // For guest reservations, send email directly
            \Illuminate\Support\Facades\Mail::to($reservation->email)->send(
                new \App\Mail\ReservationStatusUpdateMail($reservation, $previousStatus)
            );
        }
    }
}
