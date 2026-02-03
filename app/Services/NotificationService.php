<?php

namespace App\Services;

use App\Models\NotificationSetting;
use App\Models\User;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Mail;

class NotificationService
{
    /**
     * Get user's notification channels for a specific type
     */
    public function getChannelsForUser(User $user, string $notificationType): array
    {
        $setting = $user->notificationSettings()
            ->where('notification_type', $notificationType)
            ->first();

        if (!$setting || !$setting->is_enabled) {
            // Default channels if no setting exists
            return ['database'];
        }

        return $setting->channels ?? ['database'];
    }

    /**
     * Check if user has enabled a specific channel for a notification type
     */
    public function isChannelEnabled(User $user, string $notificationType, string $channel): bool
    {
        $channels = $this->getChannelsForUser($user, $notificationType);
        return in_array($channel, $channels);
    }

    /**
     * Check if email is enabled for a notification type
     */
    public function isEmailEnabled(User $user, string $notificationType): bool
    {
        return $this->isChannelEnabled($user, $notificationType, 'mail');
    }

    /**
     * Check if system (database) notification is enabled
     */
    public function isSystemEnabled(User $user, string $notificationType): bool
    {
        return $this->isChannelEnabled($user, $notificationType, 'database');
    }

    /**
     * Get or create default notification settings for a user
     */
    public function getOrCreateSettings(User $user): array
    {
        $settings = [];

        foreach (NotificationSetting::TYPES as $type => $label) {
            $setting = $user->notificationSettings()
                ->where('notification_type', $type)
                ->first();

            if (!$setting) {
                // Create default setting - both email and system enabled
                $setting = $user->notificationSettings()->create([
                    'notification_type' => $type,
                    'channels' => ['database', 'mail'],
                    'is_enabled' => true,
                ]);
            }

            $settings[$type] = [
                'id' => $setting->id,
                'type' => $type,
                'label' => $label,
                'channels' => $setting->channels,
                'is_enabled' => $setting->is_enabled,
                'email_enabled' => in_array('mail', $setting->channels ?? []),
                'system_enabled' => in_array('database', $setting->channels ?? []),
            ];
        }

        return $settings;
    }

    /**
     * Update notification settings for a user
     */
    public function updateSettings(User $user, string $notificationType, array $data): NotificationSetting
    {
        $setting = $user->notificationSettings()
            ->where('notification_type', $notificationType)
            ->first();

        $channels = [];
        if ($data['email_enabled'] ?? false) {
            $channels[] = 'mail';
        }
        if ($data['system_enabled'] ?? true) {
            $channels[] = 'database';
        }

        if ($setting) {
            $setting->update([
                'channels' => $channels,
                'is_enabled' => $data['is_enabled'] ?? true,
            ]);
        } else {
            $setting = $user->notificationSettings()->create([
                'notification_type' => $notificationType,
                'channels' => $channels,
                'is_enabled' => $data['is_enabled'] ?? true,
            ]);
        }

        return $setting;
    }

    /**
     * Bulk update notification settings
     */
    public function bulkUpdateSettings(User $user, array $settings): void
    {
        foreach ($settings as $type => $data) {
            if (array_key_exists($type, NotificationSetting::TYPES)) {
                $this->updateSettings($user, $type, $data);
            }
        }
    }
}
