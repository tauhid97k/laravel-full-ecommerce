<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ReservationSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReservationSettingController extends Controller
{
    /**
     * Display settings page
     */
    public function index(): Response
    {
        $settings = ReservationSetting::all()->keyBy('key');

        return Inertia::render('dashboard/reservations/settings', [
            'settings' => $settings->map(function ($setting) {
                $value = $setting->value;
                if ($setting->type === 'json') {
                    $value = json_decode($setting->value, true);
                } elseif ($setting->type === 'boolean') {
                    $value = (bool) $setting->value;
                } elseif ($setting->type === 'integer') {
                    $value = (int) $setting->value;
                }

                return [
                    'key' => $setting->key,
                    'value' => $value,
                    'type' => $setting->type,
                    'group' => $setting->group,
                    'description' => $setting->description,
                ];
            }),
        ]);
    }

    /**
     * Update settings
     */
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'reservations_enabled' => 'boolean',
            'min_advance_hours' => 'integer|min:0|max:168',
            'max_advance_days' => 'integer|min:1|max:365',
            'slot_duration_minutes' => 'integer|min:30|max:480',
            'buffer_time_minutes' => 'integer|min:0|max:60',
            'auto_confirm' => 'boolean',
            'operating_hours' => 'array',
            'operating_hours.*.open' => 'required|date_format:H:i',
            'operating_hours.*.close' => 'required|date_format:H:i',
            'operating_hours.*.is_open' => 'boolean',
            'max_guests_per_reservation' => 'integer|min:1|max:100',
            'min_guests_per_reservation' => 'integer|min:1|max:50',
            'send_confirmation_email' => 'boolean',
            'send_reminder_email' => 'boolean',
            'reminder_hours_before' => 'integer|min:1|max:168',
            'admin_notification_email' => 'nullable|email|max:255',
            'captcha_enabled' => 'boolean',
            'recaptcha_site_key' => 'nullable|string|max:255',
            'recaptcha_secret_key' => 'nullable|string|max:255',
            'recaptcha_min_score' => 'nullable|numeric|min:0|max:1',
            'contact_phones' => 'nullable|string|max:500',
            'location_text' => 'nullable|string|max:500',
            'notice_text' => 'nullable|string|max:500',
            'sidebar_content' => 'nullable|string|max:10000',
        ]);

        foreach ($validated as $key => $value) {
            if ($key === 'operating_hours') {
                ReservationSetting::set($key, $value, 'json');
            } elseif (is_bool($value)) {
                ReservationSetting::set($key, $value ? '1' : '0', 'boolean');
            } elseif (is_int($value)) {
                ReservationSetting::set($key, (string) $value, 'integer');
            } else {
                ReservationSetting::set($key, $value ?? '', 'string');
            }
        }

        return back()->with('success', 'Settings updated successfully.');
    }
}
