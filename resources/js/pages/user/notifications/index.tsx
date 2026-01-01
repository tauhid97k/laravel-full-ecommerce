import { Head } from '@inertiajs/react';
import UserLayout from '@/layouts/user-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Bell } from 'lucide-react';

export default function UserNotifications() {
    return (
        <UserLayout>
            <Head title="My Notifications" />

            <div className="space-y-6 p-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">My Notifications</h1>
                    <p className="mt-2 text-gray-600">View your notifications and updates.</p>
                </div>

                <Card>
                    <CardContent className="p-12 text-center">
                        <Bell className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No notifications</h3>
                        <p className="text-muted-foreground">
                            You're all caught up! New notifications will appear here.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </UserLayout>
    );
}

