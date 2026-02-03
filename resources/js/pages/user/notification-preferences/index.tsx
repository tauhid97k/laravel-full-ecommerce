import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import UserLayout from '@/layouts/user-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Bell, Mail, Monitor, Loader2 } from 'lucide-react';

interface NotificationSetting {
    id: number;
    type: string;
    label: string;
    channels: string[];
    is_enabled: boolean;
    email_enabled: boolean;
    system_enabled: boolean;
}

interface Props {
    settings: Record<string, NotificationSetting>;
}

export default function UserNotificationPreferences({ settings }: Props) {
    const [localSettings, setLocalSettings] = useState<Record<string, NotificationSetting>>(settings);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const handleToggle = (type: string, field: 'email_enabled' | 'system_enabled') => {
        setLocalSettings(prev => ({
            ...prev,
            [type]: {
                ...prev[type],
                [field]: !prev[type][field],
            },
        }));
        setSaved(false);
    };

    const handleSave = () => {
        setSaving(true);

        const settingsPayload: Record<string, { email_enabled: boolean; system_enabled: boolean; is_enabled: boolean }> = {};

        Object.entries(localSettings).forEach(([type, setting]) => {
            settingsPayload[type] = {
                email_enabled: setting.email_enabled,
                system_enabled: setting.system_enabled,
                is_enabled: true,
            };
        });

        router.put('/user/notification-preferences', {
            settings: settingsPayload,
        }, {
            preserveScroll: true,
            onSuccess: () => setSaved(true),
            onFinish: () => setSaving(false),
        });
    };

    const notificationGroups = {
        orders: {
            title: 'Order Notifications',
            description: 'Get notified about your orders and purchases',
            icon: '🛒',
            types: ['order_confirmation', 'order_status'],
        },
        reservations: {
            title: 'Reservation Notifications',
            description: 'Get notified about your table reservations',
            icon: '🍽️',
            types: ['reservation_confirmation', 'reservation_reminder'],
        },
        system: {
            title: 'System Notifications',
            description: 'General announcements and updates',
            icon: '📢',
            types: ['system'],
        },
    };

    return (
        <UserLayout>
            <Head title="Notification Preferences" />

            <div className="space-y-6 p-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Notification Preferences</h1>
                    <p className="mt-2 text-gray-600">
                        Choose how you want to receive notifications. You can enable email notifications, 
                        in-app notifications, or both.
                    </p>
                </div>

                <div className="space-y-6">
                    {Object.entries(notificationGroups).map(([groupKey, group]) => {
                        const groupSettings = group.types
                            .filter(t => localSettings[t])
                            .map(t => ({ notificationType: t, ...localSettings[t] }));

                        if (groupSettings.length === 0) return null;

                        return (
                            <Card key={groupKey}>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-lg">
                                        <span>{group.icon}</span>
                                        {group.title}
                                    </CardTitle>
                                    <CardDescription>{group.description}</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {groupSettings.map(setting => (
                                        <div
                                            key={setting.notificationType}
                                            className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="space-y-1">
                                                <Label className="text-sm font-medium">
                                                    {setting.label}
                                                </Label>
                                            </div>

                                            <div className="flex items-center gap-6">
                                                <div className="flex items-center gap-2">
                                                    <Mail className="h-4 w-4 text-muted-foreground" />
                                                    <Label 
                                                        htmlFor={`${setting.notificationType}-email`} 
                                                        className="text-sm text-muted-foreground cursor-pointer"
                                                    >
                                                        Email
                                                    </Label>
                                                    <Switch
                                                        id={`${setting.notificationType}-email`}
                                                        checked={setting.email_enabled}
                                                        onCheckedChange={() => handleToggle(setting.notificationType, 'email_enabled')}
                                                    />
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Monitor className="h-4 w-4 text-muted-foreground" />
                                                    <Label 
                                                        htmlFor={`${setting.notificationType}-system`} 
                                                        className="text-sm text-muted-foreground cursor-pointer"
                                                    >
                                                        Panel
                                                    </Label>
                                                    <Switch
                                                        id={`${setting.notificationType}-system`}
                                                        checked={setting.system_enabled}
                                                        onCheckedChange={() => handleToggle(setting.notificationType, 'system_enabled')}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <div className="flex items-center gap-4">
                    <Button 
                        onClick={handleSave} 
                        disabled={saving}
                        className="bg-[#6D182F] hover:bg-[#5a1426]"
                    >
                        {saving ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            'Save Preferences'
                        )}
                    </Button>
                    {saved && (
                        <span className="text-sm text-green-600 font-medium">
                            ✓ Preferences saved successfully
                        </span>
                    )}
                </div>

                <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="p-4">
                        <div className="flex gap-3">
                            <Bell className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                            <div className="text-sm text-blue-800">
                                <p className="font-medium mb-1">About Notifications</p>
                                <ul className="list-disc list-inside space-y-1 text-blue-700">
                                    <li><strong>Email</strong> - Receive notifications to your registered email address</li>
                                    <li><strong>Panel</strong> - See notifications in your dashboard notification center</li>
                                </ul>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </UserLayout>
    );
}
