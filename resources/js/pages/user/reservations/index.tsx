import { Head, Link } from '@inertiajs/react';
import UserLayout from '@/layouts/user-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UtensilsCrossed, Calendar, Clock, Users, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Reservation {
    id: number;
    reservation_number: string;
    status: string;
    status_label: string;
    guest_count: number;
    reservation_date: string;
    reservation_time: string;
    occasion: string | null;
    special_requests: string | null;
    table: {
        id: number;
        name: string;
        location: string;
    } | null;
    created_at: string;
}

interface UserReservationsProps {
    reservations: {
        data: Reservation[];
        links: any;
        meta: any;
    };
}

const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    completed: 'bg-blue-100 text-blue-800',
    no_show: 'bg-gray-100 text-gray-800',
};

export default function UserReservations({ reservations }: UserReservationsProps) {
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatTime = (timeString: string) => {
        if (!timeString) return '';
        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours, 10);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const hour12 = hour % 12 || 12;
        return `${hour12}:${minutes} ${ampm}`;
    };

    return (
        <UserLayout>
            <Head title="My Reservations" />

            <div className="space-y-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">My Reservations</h1>
                        <p className="mt-2 text-gray-600">View and manage your table reservations.</p>
                    </div>
                    <Link href="/wine-lounge">
                        <Button>
                            <UtensilsCrossed className="mr-2 h-4 w-4" />
                            Book a Table
                        </Button>
                    </Link>
                </div>

                {reservations.data.length > 0 ? (
                    <div className="space-y-4">
                        {reservations.data.map((reservation) => (
                            <Card key={reservation.id}>
                                <CardContent className="p-6">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="text-lg font-semibold">Reservation #{reservation.reservation_number}</h3>
                                                <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-medium", statusColors[reservation.status] || 'bg-gray-100 text-gray-800')}>
                                                    {reservation.status_label}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="h-4 w-4" />
                                                    <span>{formatDate(reservation.reservation_date)}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Clock className="h-4 w-4" />
                                                    <span>{formatTime(reservation.reservation_time)}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Users className="h-4 w-4" />
                                                    <span>{reservation.guest_count} guest(s)</span>
                                                </div>
                                                {reservation.table && (
                                                    <div className="flex items-center gap-2">
                                                        <MapPin className="h-4 w-4" />
                                                        <span>{reservation.table.name} - {reservation.table.location}</span>
                                                    </div>
                                                )}
                                            </div>
                                            {reservation.occasion && (
                                                <p className="mt-2 text-sm">
                                                    <span className="font-medium">Occasion:</span> {reservation.occasion}
                                                </p>
                                            )}
                                            {reservation.special_requests && (
                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    <span className="font-medium">Special Requests:</span> {reservation.special_requests}
                                                </p>
                                            )}
                                        </div>
                                        <div className="text-right text-sm text-muted-foreground">
                                            <p>Booked on {new Date(reservation.created_at).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <UtensilsCrossed className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                            <h3 className="text-lg font-semibold mb-2">No reservations found</h3>
                            <p className="text-muted-foreground mb-4">
                                You haven't made any table reservations yet.
                            </p>
                            <Link href="/wine-lounge">
                                <Button>Book a Table</Button>
                            </Link>
                        </CardContent>
                    </Card>
                )}
            </div>
        </UserLayout>
    );
}
