<?php

namespace App\Http\Controllers;

use App\Http\Requests\TableReservation\StoreTableReservationRequest;
use App\Models\TableReservation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class TableReservationController extends Controller
{
    /**
     * Store a new table reservation.
     */
    public function store(StoreTableReservationRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        
        // Default deposit amount (can be configured)
        $depositAmount = 2000; // KShs 20.00 in cents

        $reservation = TableReservation::create([
            'user_id' => Auth::id(),
            'reservation_number' => TableReservation::generateReservationNumber(),
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'reservation_date' => $validated['reservation_date'],
            'reservation_time' => $validated['reservation_time'],
            'number_of_guests' => $validated['number_of_guests'],
            'special_notes' => $validated['special_notes'] ?? null,
            'deposit_amount' => $depositAmount,
            'status' => 'pending',
            'payment_status' => 'unpaid',
        ]);

        // Store reservation in session for checkout
        session(['pending_reservation' => $reservation->id]);

        return redirect()->route('checkout.show')
            ->with('success', 'Table reservation created. Please complete payment to confirm your reservation.');
    }
}
