import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { toast } from 'sonner';

interface OperatingHour {
    open: string;
    close: string;
    is_open: boolean;
}

interface Setting {
    key: string;
    value: any;
    type: string;
    group: string;
    description: string;
}

interface Props {
    settings: Record<string, Setting>;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/management/dashboard' },
    { title: 'Reservations', href: '/management/reservations' },
    { title: 'Settings', href: '/management/reservations/settings/edit' },
];

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export default function ReservationSettings({ settings }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        reservations_enabled: settings.reservations_enabled?.value ?? true,
        min_advance_hours: settings.min_advance_hours?.value ?? 2,
        max_advance_days: settings.max_advance_days?.value ?? 30,
        slot_duration_minutes: settings.slot_duration_minutes?.value ?? 120,
        buffer_time_minutes: settings.buffer_time_minutes?.value ?? 15,
        auto_confirm: settings.auto_confirm?.value ?? false,
        operating_hours: settings.operating_hours?.value ?? {},
        max_guests_per_reservation: settings.max_guests_per_reservation?.value ?? 20,
        min_guests_per_reservation: settings.min_guests_per_reservation?.value ?? 1,
        send_confirmation_email: settings.send_confirmation_email?.value ?? true,
        send_reminder_email: settings.send_reminder_email?.value ?? true,
        reminder_hours_before: settings.reminder_hours_before?.value ?? 24,
        admin_notification_email: settings.admin_notification_email?.value ?? '',
        captcha_enabled: settings.captcha_enabled?.value ?? true,
        recaptcha_site_key: settings.recaptcha_site_key?.value ?? '',
        recaptcha_secret_key: settings.recaptcha_secret_key?.value ?? '',
        recaptcha_min_score: settings.recaptcha_min_score?.value ?? '0.5',
        contact_phones: settings.contact_phones?.value ?? '',
        location_text: settings.location_text?.value ?? '',
        notice_text: settings.notice_text?.value ?? '',
        sidebar_content: settings.sidebar_content?.value ?? '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put('/management/reservations/settings', {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Settings saved successfully');
            },
            onError: () => {
                toast.error('Failed to save settings');
            },
        });
    };

    const updateOperatingHour = (day: string, field: keyof OperatingHour, value: string | boolean) => {
        setData('operating_hours', {
            ...data.operating_hours,
            [day]: {
                ...data.operating_hours[day],
                [field]: value,
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reservation Settings" />

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Reservation Settings</h1>
                        <p className="text-muted-foreground">
                            Configure reservation system settings and operating hours
                        </p>
                    </div>
                    <Button type="submit" disabled={processing}>
                        {processing ? 'Saving...' : 'Save Settings'}
                    </Button>
                </div>

                {/* General Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle>General Settings</CardTitle>
                        <CardDescription>
                            Basic reservation system configuration
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label>Enable Reservations</Label>
                                <p className="text-sm text-muted-foreground">
                                    Allow customers to make reservations online
                                </p>
                            </div>
                            <Switch
                                checked={data.reservations_enabled}
                                onCheckedChange={(checked) => setData('reservations_enabled', checked)}
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label>Auto-Confirm Reservations</Label>
                                <p className="text-sm text-muted-foreground">
                                    Automatically confirm reservations without manual approval
                                </p>
                            </div>
                            <Switch
                                checked={data.auto_confirm}
                                onCheckedChange={(checked) => setData('auto_confirm', checked)}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="min_advance_hours">Min Advance Hours</Label>
                                <Input
                                    id="min_advance_hours"
                                    type="number"
                                    min="0"
                                    max="168"
                                    value={data.min_advance_hours}
                                    onChange={(e) => setData('min_advance_hours', parseInt(e.target.value))}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Minimum hours before booking
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="max_advance_days">Max Advance Days</Label>
                                <Input
                                    id="max_advance_days"
                                    type="number"
                                    min="1"
                                    max="365"
                                    value={data.max_advance_days}
                                    onChange={(e) => setData('max_advance_days', parseInt(e.target.value))}
                                />
                                <p className="text-xs text-muted-foreground">
                                    How far in advance to book
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="slot_duration_minutes">Slot Duration (min)</Label>
                                <Input
                                    id="slot_duration_minutes"
                                    type="number"
                                    min="30"
                                    max="480"
                                    step="15"
                                    value={data.slot_duration_minutes}
                                    onChange={(e) => setData('slot_duration_minutes', parseInt(e.target.value))}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Duration per time slot
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="buffer_time_minutes">Buffer Time (min)</Label>
                                <Input
                                    id="buffer_time_minutes"
                                    type="number"
                                    min="0"
                                    max="60"
                                    step="5"
                                    value={data.buffer_time_minutes}
                                    onChange={(e) => setData('buffer_time_minutes', parseInt(e.target.value))}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Time between slots
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Operating Hours */}
                <Card>
                    <CardHeader>
                        <CardTitle>Operating Hours</CardTitle>
                        <CardDescription>
                            Set when the wine lounge is open for reservations
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {days.map((day) => {
                                const hours = data.operating_hours[day] || { open: '10:00', close: '22:00', is_open: true };
                                return (
                                    <div key={day} className="flex items-center gap-4 py-2 border-b last:border-0">
                                        <div className="w-32">
                                            <Label className="capitalize font-medium">{day}</Label>
                                        </div>
                                        <Switch
                                            checked={hours.is_open}
                                            onCheckedChange={(checked) => updateOperatingHour(day, 'is_open', checked)}
                                        />
                                        <span className="text-sm text-muted-foreground w-16">
                                            {hours.is_open ? 'Open' : 'Closed'}
                                        </span>
                                        {hours.is_open && (
                                            <>
                                                <Input
                                                    type="time"
                                                    value={hours.open}
                                                    onChange={(e) => updateOperatingHour(day, 'open', e.target.value)}
                                                    className="w-32"
                                                />
                                                <span className="text-muted-foreground">to</span>
                                                <Input
                                                    type="time"
                                                    value={hours.close}
                                                    onChange={(e) => updateOperatingHour(day, 'close', e.target.value)}
                                                    className="w-32"
                                                />
                                            </>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                {/* Capacity Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle>Capacity Settings</CardTitle>
                        <CardDescription>
                            Configure guest limits per reservation
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="min_guests_per_reservation">Minimum Guests</Label>
                                <Input
                                    id="min_guests_per_reservation"
                                    type="number"
                                    min="1"
                                    max="50"
                                    value={data.min_guests_per_reservation}
                                    onChange={(e) => setData('min_guests_per_reservation', parseInt(e.target.value))}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="max_guests_per_reservation">Maximum Guests</Label>
                                <Input
                                    id="max_guests_per_reservation"
                                    type="number"
                                    min="1"
                                    max="100"
                                    value={data.max_guests_per_reservation}
                                    onChange={(e) => setData('max_guests_per_reservation', parseInt(e.target.value))}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Notification Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle>Notification Settings</CardTitle>
                        <CardDescription>
                            Configure email notifications for reservations
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label>Send Confirmation Email</Label>
                                <p className="text-sm text-muted-foreground">
                                    Email guests when reservation is confirmed
                                </p>
                            </div>
                            <Switch
                                checked={data.send_confirmation_email}
                                onCheckedChange={(checked) => setData('send_confirmation_email', checked)}
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label>Send Reminder Email</Label>
                                <p className="text-sm text-muted-foreground">
                                    Remind guests before their reservation
                                </p>
                            </div>
                            <Switch
                                checked={data.send_reminder_email}
                                onCheckedChange={(checked) => setData('send_reminder_email', checked)}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="reminder_hours_before">Reminder Hours Before</Label>
                                <Input
                                    id="reminder_hours_before"
                                    type="number"
                                    min="1"
                                    max="168"
                                    value={data.reminder_hours_before}
                                    onChange={(e) => setData('reminder_hours_before', parseInt(e.target.value))}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="admin_notification_email">Admin Email</Label>
                                <Input
                                    id="admin_notification_email"
                                    type="email"
                                    placeholder="admin@example.com"
                                    value={data.admin_notification_email}
                                    onChange={(e) => setData('admin_notification_email', e.target.value)}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Security Settings (CAPTCHA) */}
                <Card>
                    <CardHeader>
                        <CardTitle>Security Settings (CAPTCHA)</CardTitle>
                        <CardDescription>
                            Configure Google reCAPTCHA v3 to prevent spam submissions
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label>Enable CAPTCHA</Label>
                                <p className="text-sm text-muted-foreground">
                                    Protect reservation form from spam bots
                                </p>
                            </div>
                            <Switch
                                checked={data.captcha_enabled}
                                onCheckedChange={(checked) => setData('captcha_enabled', checked)}
                            />
                        </div>

                        {data.captcha_enabled && (
                            <div className="space-y-4 pt-4 border-t">
                                <p className="text-sm text-muted-foreground">
                                    Get your reCAPTCHA v3 keys from{' '}
                                    <a
                                        href="https://www.google.com/recaptcha/admin"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-primary hover:underline"
                                    >
                                        Google reCAPTCHA Admin Console
                                    </a>
                                </p>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="recaptcha_site_key">Site Key</Label>
                                        <Input
                                            id="recaptcha_site_key"
                                            type="text"
                                            placeholder="6Lc..."
                                            value={data.recaptcha_site_key}
                                            onChange={(e) => setData('recaptcha_site_key', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="recaptcha_secret_key">Secret Key</Label>
                                        <Input
                                            id="recaptcha_secret_key"
                                            type="password"
                                            placeholder="6Lc..."
                                            value={data.recaptcha_secret_key}
                                            onChange={(e) => setData('recaptcha_secret_key', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2 max-w-xs">
                                    <Label htmlFor="recaptcha_min_score">Minimum Score (0.0 - 1.0)</Label>
                                    <Input
                                        id="recaptcha_min_score"
                                        type="number"
                                        step="0.1"
                                        min="0"
                                        max="1"
                                        value={data.recaptcha_min_score}
                                        onChange={(e) => setData('recaptcha_min_score', e.target.value)}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Lower = more permissive. Recommended: 0.5
                                    </p>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Public Display Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle>Public Display Information</CardTitle>
                        <CardDescription>
                            Information displayed on the reservation page sidebar
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="contact_phones">Contact Phone Numbers</Label>
                            <Input
                                id="contact_phones"
                                type="text"
                                placeholder="0757979574, 0757976191, 0714116851"
                                value={data.contact_phones}
                                onChange={(e) => setData('contact_phones', e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">
                                Comma-separated phone numbers shown on reservation page
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="location_text">Location Address</Label>
                            <Input
                                id="location_text"
                                type="text"
                                placeholder="Karen Plains Arcade, opposite Waterfront Mall, Karen Plains Road"
                                value={data.location_text}
                                onChange={(e) => setData('location_text', e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">
                                Venue location shown on reservation page
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="notice_text">Special Notice</Label>
                            <Input
                                id="notice_text"
                                type="text"
                                placeholder="We Are Cashless!"
                                value={data.notice_text}
                                onChange={(e) => setData('notice_text', e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">
                                Optional notice displayed prominently (e.g., "We Are Cashless!")
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label>Additional Sidebar Content</Label>
                            <RichTextEditor
                                value={data.sidebar_content}
                                onChange={(value) => setData('sidebar_content', value)}
                                placeholder="Add any additional information, notes, or content to display in the reservation page sidebar..."
                                className="min-h-[200px]"
                                uploadContext="reservations"
                            />
                            <p className="text-xs text-muted-foreground">
                                Custom content displayed in the reservation page sidebar. You can add formatted text, images, links, etc.
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Save Button */}
                <div className="flex justify-end">
                    <Button type="submit" disabled={processing} size="lg">
                        {processing ? 'Saving...' : 'Save All Settings'}
                    </Button>
                </div>
            </form>
        </AppLayout>
    );
}
