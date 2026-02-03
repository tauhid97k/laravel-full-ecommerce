import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

import HeadingSmall from '@/components/heading-small';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { type BreadcrumbItem } from '@/types';

import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { Bell, Mail, Monitor } from 'lucide-react';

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
    notificationTypes: Record<string, string>;
    channels: string[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Notification settings',
        href: '/settings/notifications',
    },
];

export default function Notifications({ settings }: Props) {
    const [localSettings, setLocalSettings] = useState<Record<string, NotificationSetting>>(settings);
    const [saving, setSaving] = useState(false);

    const handleToggle = (type: string, field: 'email_enabled' | 'system_enabled' | 'is_enabled') => {
        setLocalSettings(prev => ({
            ...prev,
            [type]: {
                ...prev[type],
                [field]: !prev[type][field],
            },
        }));
    };

    const handleSave = () => {
        setSaving(true);

        const settingsPayload: Record<string, { email_enabled: boolean; system_enabled: boolean; is_enabled: boolean }> = {};

        Object.entries(localSettings).forEach(([type, setting]) => {
            settingsPayload[type] = {
                email_enabled: setting.email_enabled,
                system_enabled: setting.system_enabled,
                is_enabled: setting.is_enabled,
            };
        });

        router.put('/settings/notifications', {
            settings: settingsPayload,
        }, {
            preserveScroll: true,
            onFinish: () => setSaving(false),
        });
    };

    const notificationGroups = {
        orders: {
            title: 'Order Notifications',
            description: 'Notifications about your orders and purchases',
            types: ['order_confirmation', 'order_status', 'order_placed'],
        },
        reservations: {
            title: 'Reservation Notifications',
            description: 'Notifications about your table reservations',
            types: ['reservation_confirmation', 'reservation_reminder'],
        },
        products: {
            title: 'Product Notifications',
            description: 'Notifications about products and inventory',
            types: ['product_approved', 'product_rejected', 'low_stock'],
        },
        system: {
            title: 'System Notifications',
            description: 'General system announcements and updates',
            types: ['system'],
        },
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Notification settings" />

            <SettingsLayout>
                <div className="space-y-6">
                    <HeadingSmall
                        title="Notification preferences"
                        description="Choose how you want to receive notifications"
                    />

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
                                            <Bell className="h-5 w-5" />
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
                                                        <Label htmlFor={`${setting.notificationType}-email`} className="text-sm text-muted-foreground">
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
                                                        <Label htmlFor={`${setting.notificationType}-system`} className="text-sm text-muted-foreground">
                                                            System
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

                    <div className="flex justify-end">
                        <Button onClick={handleSave} disabled={saving}>
                            {saving ? 'Saving...' : 'Save preferences'}
                        </Button>
                    </div>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
