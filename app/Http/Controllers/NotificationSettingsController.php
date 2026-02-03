<?php

namespace App\Http\Controllers;

use App\Models\NotificationSetting;
use App\Services\NotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationSettingsController extends Controller
{
    public function __construct(
        protected NotificationService $notificationService
    ) {}

    /**
     * Display notification settings page (admin settings).
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $settings = $this->notificationService->getOrCreateSettings($user);

        return Inertia::render('settings/notifications', [
            'settings' => $settings,
            'notificationTypes' => NotificationSetting::TYPES,
            'channels' => NotificationSetting::CHANNELS,
        ]);
    }

    /**
     * Display notification settings page for user dashboard.
     */
    public function userIndex(Request $request): Response
    {
        $user = $request->user();
        $settings = $this->notificationService->getOrCreateSettings($user);

        return Inertia::render('user/notification-preferences/index', [
            'settings' => $settings,
        ]);
    }

    /**
     * Update notification settings.
     */
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'settings' => ['required', 'array'],
            'settings.*.email_enabled' => ['required', 'boolean'],
            'settings.*.system_enabled' => ['required', 'boolean'],
            'settings.*.is_enabled' => ['required', 'boolean'],
        ]);

        $user = $request->user();
        $this->notificationService->bulkUpdateSettings($user, $validated['settings']);

        return back()->with('success', 'Notification preferences updated successfully.');
    }

    /**
     * Update a single notification setting.
     */
    public function updateSingle(Request $request, string $type): RedirectResponse
    {
        if (!array_key_exists($type, NotificationSetting::TYPES)) {
            return back()->with('error', 'Invalid notification type.');
        }

        $validated = $request->validate([
            'email_enabled' => ['required', 'boolean'],
            'system_enabled' => ['required', 'boolean'],
            'is_enabled' => ['required', 'boolean'],
        ]);

        $user = $request->user();
        $this->notificationService->updateSettings($user, $type, $validated);

        return back()->with('success', 'Notification preference updated.');
    }
}
