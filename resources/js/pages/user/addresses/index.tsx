import { Head } from '@inertiajs/react';
import UserLayout from '@/layouts/user-layout';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin } from 'lucide-react';

export default function UserAddresses() {
    return (
        <UserLayout>
            <Head title="My Addresses" />

            <div className="space-y-6 p-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">My Addresses</h1>
                    <p className="mt-2 text-gray-600">Manage your shipping addresses.</p>
                </div>

                <Card>
                    <CardContent className="p-12 text-center">
                        <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No addresses saved</h3>
                        <p className="text-muted-foreground">
                            Add your first shipping address to get started.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </UserLayout>
    );
}

