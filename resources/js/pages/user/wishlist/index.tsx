import { Head } from '@inertiajs/react';
import UserLayout from '@/layouts/user-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Heart } from 'lucide-react';

export default function UserWishlist() {
    return (
        <UserLayout>
            <Head title="My Wishlist" />

            <div className="space-y-6 p-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">My Wishlist</h1>
                    <p className="mt-2 text-gray-600">Your saved items.</p>
                </div>

                <Card>
                    <CardContent className="p-12 text-center">
                        <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">Your wishlist is empty</h3>
                        <p className="text-muted-foreground">
                            Start adding items you love to your wishlist.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </UserLayout>
    );
}

