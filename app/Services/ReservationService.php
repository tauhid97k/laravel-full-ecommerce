<?php

namespace App\Services;

use App\Models\ReservationBlockedDate;
use App\Models\ReservationSetting;
use App\Models\ReservationTable;
use App\Models\TableReservation;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class ReservationService
{
    /**
     * Get available time slots for a specific date
     */
    public function getAvailableSlots(string $date, int $guests): array
    {
        $dateObj = Carbon::parse($date);
        $dayOfWeek = strtolower($dateObj->format('l'));

        // Check if date is blocked
        if (ReservationBlockedDate::isDateBlocked($date)) {
            return [];
        }

        // Get operating hours for the day
        $operatingHours = ReservationSetting::getOperatingHours();
        $dayHours = $operatingHours[$dayOfWeek] ?? null;

        if (!$dayHours || !($dayHours['is_open'] ?? false)) {
            return [];
        }

        $openTime = Carbon::parse($date . ' ' . $dayHours['open']);
        $closeTime = Carbon::parse($date . ' ' . $dayHours['close']);

        // Get settings
        $slotDuration = ReservationSetting::get('slot_duration_minutes', 120);
        $bufferTime = ReservationSetting::get('buffer_time_minutes', 15);
        $minAdvanceHours = ReservationSetting::get('min_advance_hours', 2);

        // Calculate minimum booking time
        $now = now();
        $minBookingTime = $now->copy()->addHours($minAdvanceHours);

        // Generate all possible slots
        $slots = [];
        $currentSlot = $openTime->copy();

        // Last slot should end before closing time
        $lastSlotStart = $closeTime->copy()->subMinutes($slotDuration);

        while ($currentSlot <= $lastSlotStart) {
            $slotStart = $currentSlot->copy();
            $slotEnd = $currentSlot->copy()->addMinutes($slotDuration);

            // Skip if slot start is in the past
            if ($slotStart < $minBookingTime) {
                $currentSlot->addMinutes($slotDuration + $bufferTime);
                continue;
            }

            // Check if time slot is blocked
            if (ReservationBlockedDate::isTimeSlotBlocked($date, $slotStart->format('H:i:s'), $slotEnd->format('H:i:s'))) {
                $currentSlot->addMinutes($slotDuration + $bufferTime);
                continue;
            }

            // Check table availability
            $availableTables = ReservationTable::getAvailableTables(
                $date,
                $slotStart->format('H:i:s'),
                $slotEnd->format('H:i:s'),
                $guests
            );

            if ($availableTables->isNotEmpty()) {
                $slots[] = [
                    'start_time' => $slotStart->format('H:i'),
                    'end_time' => $slotEnd->format('H:i'),
                    'available_tables' => $availableTables->count(),
                    'display' => $slotStart->format('g:i A') . ' - ' . $slotEnd->format('g:i A'),
                ];
            }

            $currentSlot->addMinutes($slotDuration + $bufferTime);
        }

        return $slots;
    }

    /**
     * Get available dates for the next N days
     */
    public function getAvailableDates(int $days = 30): array
    {
        $maxAdvanceDays = ReservationSetting::get('max_advance_days', 30);
        $days = min($days, $maxAdvanceDays);

        $dates = [];
        $operatingHours = ReservationSetting::getOperatingHours();
        $today = now()->startOfDay();

        for ($i = 0; $i < $days; $i++) {
            $date = $today->copy()->addDays($i);
            $dayOfWeek = strtolower($date->format('l'));
            $dayHours = $operatingHours[$dayOfWeek] ?? null;

            // Check if day is open
            if (!$dayHours || !($dayHours['is_open'] ?? false)) {
                continue;
            }

            // Check if date is blocked
            if (ReservationBlockedDate::isDateBlocked($date)) {
                continue;
            }

            $dates[] = [
                'date' => $date->format('Y-m-d'),
                'display' => $date->format('D, M j, Y'),
                'day' => $date->format('l'),
            ];
        }

        return $dates;
    }

    /**
     * Check if a specific slot is available
     */
    public function isSlotAvailable(string $date, string $startTime, string $endTime, int $guests, ?int $excludeReservationId = null): bool
    {
        // Check if date is blocked
        if (ReservationBlockedDate::isDateBlocked($date)) {
            return false;
        }

        // Check if time slot is blocked
        if (ReservationBlockedDate::isTimeSlotBlocked($date, $startTime, $endTime)) {
            return false;
        }

        // Check table availability
        $availableTables = ReservationTable::active()
            ->forGuests($guests)
            ->get()
            ->filter(function ($table) use ($date, $startTime, $endTime, $excludeReservationId) {
                return $table->isAvailable($date, $startTime, $endTime, $excludeReservationId);
            });

        return $availableTables->isNotEmpty();
    }

    /**
     * Auto-assign a table to a reservation
     */
    public function assignTable(TableReservation $reservation): ?ReservationTable
    {
        $availableTables = ReservationTable::getAvailableTables(
            $reservation->reservation_date->format('Y-m-d'),
            $reservation->slot_start_time,
            $reservation->slot_end_time,
            $reservation->number_of_guests
        );

        if ($availableTables->isEmpty()) {
            return null;
        }

        // Get the smallest table that fits the party
        $table = $availableTables->sortBy('max_capacity')->first();

        $reservation->update(['reservation_table_id' => $table->id]);

        return $table;
    }

    /**
     * Verify reCAPTCHA token
     */
    public function verifyCaptcha(string $token): array
    {
        $secretKey = ReservationSetting::get('recaptcha_secret_key');
        $minScore = (float) ReservationSetting::get('recaptcha_min_score', 0.5);

        if (empty($secretKey)) {
            // CAPTCHA not configured, allow submission
            return ['success' => true, 'score' => null];
        }

        $response = \Illuminate\Support\Facades\Http::asForm()->post('https://www.google.com/recaptcha/api/siteverify', [
            'secret' => $secretKey,
            'response' => $token,
        ]);

        $result = $response->json();

        if (!($result['success'] ?? false)) {
            return ['success' => false, 'score' => 0, 'error' => 'CAPTCHA verification failed'];
        }

        $score = $result['score'] ?? 0;

        return [
            'success' => $score >= $minScore,
            'score' => $score,
            'error' => $score < $minScore ? 'CAPTCHA score too low' : null,
        ];
    }

    /**
     * Get reservation statistics
     */
    public function getStatistics(): array
    {
        $today = today();
        $thisWeekStart = $today->copy()->startOfWeek();
        $thisMonthStart = $today->copy()->startOfMonth();

        return [
            'today' => [
                'total' => TableReservation::whereDate('reservation_date', $today)->count(),
                'pending' => TableReservation::whereDate('reservation_date', $today)->pending()->count(),
                'confirmed' => TableReservation::whereDate('reservation_date', $today)->confirmed()->count(),
                'guests' => TableReservation::whereDate('reservation_date', $today)
                    ->whereIn('status', ['pending', 'confirmed'])
                    ->sum('number_of_guests'),
            ],
            'upcoming' => [
                'total' => TableReservation::upcoming()->count(),
                'pending' => TableReservation::upcoming()->pending()->count(),
                'confirmed' => TableReservation::upcoming()->confirmed()->count(),
            ],
            'this_week' => TableReservation::whereBetween('reservation_date', [$thisWeekStart, $today->copy()->endOfWeek()])->count(),
            'this_month' => TableReservation::whereBetween('reservation_date', [$thisMonthStart, $today->copy()->endOfMonth()])->count(),
            'total_tables' => ReservationTable::active()->count(),
            'total_capacity' => ReservationTable::getTotalCapacity(),
        ];
    }

    /**
     * Get guest count options based on settings
     */
    public function getGuestOptions(): array
    {
        $min = ReservationSetting::get('min_guests_per_reservation', 1);
        $max = ReservationSetting::get('max_guests_per_reservation', 20);

        $options = [];
        for ($i = $min; $i <= $max; $i++) {
            $options[] = [
                'value' => $i,
                'label' => $i . ' ' . ($i === 1 ? 'Guest' : 'Guests'),
            ];
        }

        return $options;
    }

    /**
     * Get occasion options
     */
    public function getOccasionOptions(): array
    {
        return [
            ['value' => '', 'label' => 'Select an occasion (optional)'],
            ['value' => 'birthday', 'label' => 'Birthday'],
            ['value' => 'anniversary', 'label' => 'Anniversary'],
            ['value' => 'business', 'label' => 'Business Meeting'],
            ['value' => 'date_night', 'label' => 'Date Night'],
            ['value' => 'celebration', 'label' => 'Celebration'],
            ['value' => 'wine_tasting', 'label' => 'Wine Tasting'],
            ['value' => 'other', 'label' => 'Other'],
        ];
    }
}
