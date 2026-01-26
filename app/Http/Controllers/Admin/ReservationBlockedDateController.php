<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ReservationBlockedDate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReservationBlockedDateController extends Controller
{
    /**
     * Display blocked dates list
     */
    public function index(): Response
    {
        $blockedDates = ReservationBlockedDate::future()
            ->ordered()
            ->paginate(20);

        return Inertia::render('dashboard/reservations/blocked-dates/index', [
            'blockedDates' => $blockedDates,
        ]);
    }

    /**
     * Store a new blocked date
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'blocked_date' => 'required|date|after_or_equal:today|unique:reservation_blocked_dates,blocked_date',
            'reason' => 'nullable|string|max:255',
            'is_full_day' => 'boolean',
            'blocked_from' => 'required_if:is_full_day,false|nullable|date_format:H:i',
            'blocked_until' => 'required_if:is_full_day,false|nullable|date_format:H:i|after:blocked_from',
        ]);

        ReservationBlockedDate::create([
            'blocked_date' => $validated['blocked_date'],
            'reason' => $validated['reason'] ?? null,
            'is_full_day' => $validated['is_full_day'] ?? true,
            'blocked_from' => $validated['is_full_day'] ?? true ? null : $validated['blocked_from'],
            'blocked_until' => $validated['is_full_day'] ?? true ? null : $validated['blocked_until'],
        ]);

        return back()->with('success', 'Date blocked successfully.');
    }

    /**
     * Update a blocked date
     */
    public function update(Request $request, ReservationBlockedDate $blockedDate): RedirectResponse
    {
        $validated = $request->validate([
            'blocked_date' => 'required|date|unique:reservation_blocked_dates,blocked_date,' . $blockedDate->id,
            'reason' => 'nullable|string|max:255',
            'is_full_day' => 'boolean',
            'blocked_from' => 'required_if:is_full_day,false|nullable|date_format:H:i',
            'blocked_until' => 'required_if:is_full_day,false|nullable|date_format:H:i|after:blocked_from',
        ]);

        $blockedDate->update([
            'blocked_date' => $validated['blocked_date'],
            'reason' => $validated['reason'] ?? null,
            'is_full_day' => $validated['is_full_day'] ?? true,
            'blocked_from' => $validated['is_full_day'] ?? true ? null : $validated['blocked_from'],
            'blocked_until' => $validated['is_full_day'] ?? true ? null : $validated['blocked_until'],
        ]);

        return back()->with('success', 'Blocked date updated successfully.');
    }

    /**
     * Delete a blocked date
     */
    public function destroy(ReservationBlockedDate $blockedDate): RedirectResponse
    {
        $blockedDate->delete();

        return back()->with('success', 'Blocked date removed successfully.');
    }
}
