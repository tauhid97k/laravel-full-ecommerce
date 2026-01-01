import { Head } from '@inertiajs/react';
import UserLayout from '@/layouts/user-layout';
import { Card, CardContent } from '@/components/ui/card';
import { HelpCircle } from 'lucide-react';

export default function UserSupport() {
    return (
        <UserLayout>
            <Head title="Support" />

            <div className="space-y-6 p-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Support & Tickets</h1>
                    <p className="mt-2 text-gray-600">Get help and submit support tickets.</p>
                </div>

                <Card>
                    <CardContent className="p-12 text-center">
                        <HelpCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No support tickets</h3>
                        <p className="text-muted-foreground">
                            Create a support ticket if you need assistance.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </UserLayout>
    );
}

