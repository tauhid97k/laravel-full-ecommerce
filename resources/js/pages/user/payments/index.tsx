import { Head } from '@inertiajs/react';
import UserLayout from '@/layouts/user-layout';
import { Card, CardContent } from '@/components/ui/card';
import { CreditCard } from 'lucide-react';

export default function UserPayments() {
    return (
        <UserLayout>
            <Head title="My Payments" />

            <div className="space-y-6 p-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">My Payments</h1>
                    <p className="mt-2 text-gray-600">Manage your payment methods and saved cards.</p>
                </div>

                <Card>
                    <CardContent className="p-12 text-center">
                        <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No payment methods saved</h3>
                        <p className="text-muted-foreground">
                            Add a payment method for faster checkout.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </UserLayout>
    );
}

