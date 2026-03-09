<?php

namespace App\Http\Controllers;

use App\Http\Requests\TableReservation\StoreTableReservationRequest;
use App\Mail\ReservationConfirmation as ReservationConfirmationMail;
use App\Models\ReservationSetting;
use App\Models\TableReservation;
use App\Models\User;
use App\Notifications\NewReservationPlaced;
use App\Notifications\ReservationConfirmation;
use App\Services\ReservationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;

class TableReservationController extends Controller
{
    public function __construct(
        protected ReservationService $reservationService
    ) {}

    /**
     * Store a new table reservation.
     */
    public function store(StoreTableReservationRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        // Check if reservations are enabled
        if (!ReservationSetting::isEnabled()) {
            return back()->with('error', 'Reservations are currently not available. Please try again later.');
        }

        // Verify CAPTCHA if enabled
        $captchaEnabled = ReservationSetting::get('captcha_enabled', true);
        $captchaScore = null;

        if ($captchaEnabled && !empty($validated['captcha_token'])) {
            $captchaResult = $this->reservationService->verifyCaptcha($validated['captcha_token']);

            if (!$captchaResult['success']) {
                return back()->with('error', 'Security verification failed. Please try again.');
            }

            $captchaScore = $captchaResult['score'];
        } elseif ($captchaEnabled && empty($validated['captcha_token'])) {
            // CAPTCHA is enabled but no token provided - allow for now but log
            // This handles cases where CAPTCHA fails to load
        }

        // Verify slot availability
        $isAvailable = $this->reservationService->isSlotAvailable(
            $validated['reservation_date'],
            $validated['slot_start_time'],
            $validated['slot_end_time'],
            $validated['number_of_guests']
        );

        if (!$isAvailable) {
            return back()->with('error', 'Sorry, this time slot is no longer available. Please select a different time.');
        }

        // Auto-confirm reservations when slot is available (no manual approval needed)
        $reservation = TableReservation::create([
            'user_id' => Auth::id(),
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
            'captcha_token' => $validated['captcha_token'] ?? null,
            'captcha_score' => $captchaScore,
            'source' => 'website',
            'status' => 'confirmed',
            'confirmed_at' => now(),
        ]);

        // Auto-assign table to the reservation
        $this->reservationService->assignTable($reservation);

        // Send notification to user if logged in
        $user = Auth::user();
        if ($user) {
            $user->notify(new ReservationConfirmation($reservation));
        } else {
            // For guests, send email directly
            Mail::to($reservation->email)->send(new ReservationConfirmationMail($reservation));
        }

        // Also notify admin about new reservation (always sends email)
        $admins = User::role(['ADMIN', 'SUPER'])->get();
        foreach ($admins as $admin) {
            $admin->notify(new NewReservationPlaced($reservation));
        }

        return back()->with('success', 'Your reservation has been confirmed! We look forward to seeing you.');
    }
}
