import { Head, Link } from '@inertiajs/react';
import UserLayout from '@/layouts/user-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, MapPin, Clock, Ticket, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EventBooking {
    id: number;
    booking_number: string;
    status: string;
    status_label: string;
    quantity: number;
    total_amount: number;
    formatted_total: string;
    created_at: string;
    event: {
        id: number;
        title: string;
        slug: string;
        event_date: string;
        start_time: string;
        end_time: string;
        location: string;
        venue: string;
        featured_image_url: string | null;
    };
}

interface UserEventsProps {
    bookings: {
        data: EventBooking[];
        links: any;
        meta: any;
    };
}

const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    completed: 'bg-blue-100 text-blue-800',
};

export default function UserEvents({ bookings }: UserEventsProps) {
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
            <Head title="My Events" />

            <div className="space-y-6 p-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">My Events</h1>
                    <p className="mt-2 text-gray-600">View your event bookings and tickets.</p>
                </div>

                {bookings.data.length > 0 ? (
                    <div className="space-y-4">
                        {bookings.data.map((booking) => (
                            <Card key={booking.id}>
                                <CardContent className="p-6">
                                    <div className="flex flex-col md:flex-row gap-4">
                                        {booking.event.featured_image_url && (
                                            <div className="w-full md:w-32 h-24 flex-shrink-0">
                                                <img
                                                    src={booking.event.featured_image_url}
                                                    alt={booking.event.title}
                                                    className="w-full h-full object-cover rounded-lg"
                                                />
                                            </div>
                                        )}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="text-lg font-semibold">{booking.event.title}</h3>
                                                <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-medium", statusColors[booking.status] || 'bg-gray-100 text-gray-800')}>
                                                    {booking.status_label}
                                                </span>
                                            </div>
                                            <div className="space-y-1 text-sm text-muted-foreground">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="h-4 w-4" />
                                                    <span>{formatDate(booking.event.event_date)}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Clock className="h-4 w-4" />
                                                    <span>{formatTime(booking.event.start_time)} - {formatTime(booking.event.end_time)}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <MapPin className="h-4 w-4" />
                                                    <span>{booking.event.venue}, {booking.event.location}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Ticket className="h-4 w-4" />
                                                    <span>{booking.quantity} ticket(s)</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end justify-between">
                                            <div className="text-right">
                                                <p className="text-sm text-muted-foreground">Booking #{booking.booking_number}</p>
                                                <p className="text-lg font-semibold">{booking.formatted_total}</p>
                                            </div>
                                            <Link href={`/events/${booking.event.slug}`}>
                                                <Button variant="outline" size="sm">
                                                    <Eye className="mr-2 h-4 w-4" />
                                                    View Event
                                                </Button>
                                            </Link>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                            <h3 className="text-lg font-semibold mb-2">No event bookings found</h3>
                            <p className="text-muted-foreground mb-4">
                                You haven't booked any events yet.
                            </p>
                            <Link href="/events">
                                <Button>Browse Events</Button>
                            </Link>
                        </CardContent>
                    </Card>
                )}
            </div>
        </UserLayout>
    );
}
