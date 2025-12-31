import { useState } from 'react';
import { useForm, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, MapPin, ShoppingCart } from 'lucide-react';
import { Link } from '@inertiajs/react';

interface Event {
    id: number;
    title: string;
    slug: string;
    short_description?: string;
    event_date: string;
    start_time: string;
    end_time: string;
    location: string;
    venue?: string;
    price_per_ticket: number;
    price_per_ticket_in_ksh: number;
    formatted_price_per_ticket: string;
    max_capacity?: number;
    available_tickets?: number;
    is_available: boolean;
}

interface UpcomingEventsSectionProps {
    events?: Event[];
}

export function UpcomingEventsSection({ events = [] }: UpcomingEventsSectionProps) {
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
    const [showBookingForm, setShowBookingForm] = useState(false);

    // Debug: Log events to console
    console.log('UpcomingEventsSection - Events received:', events, 'Count:', events?.length || 0);

    const { data, setData, post, processing, errors, reset } = useForm({
        event_id: '',
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        number_of_tickets: '1',
        special_notes: '',
    });

    const handleAddToCart = (event: Event) => {
        setSelectedEvent(event);
        setData({
            event_id: event.id.toString(),
            first_name: '',
            last_name: '',
            email: '',
            phone: '',
            number_of_tickets: '1',
            special_notes: '',
        });
        setShowBookingForm(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/event-bookings', {
            onSuccess: () => {
                setShowBookingForm(false);
                reset();
            },
        });
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const day = date.getDate();
        const month = date.toLocaleString('en-US', { month: 'short' }).toUpperCase();
        const year = date.getFullYear();
        return { day, month, year };
    };

    const formatTime = (timeString: string) => {
        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    return (
        <section className="py-16 md:py-24 bg-white">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="text-center mb-12">
                    <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                        Upcoming Events
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Join us for exclusive wine tasting experiences and masterclasses
                    </p>
                </div>

                {events.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-600 text-lg">
                            No upcoming events at the moment. Check back soon!
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Events Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
                    {events.map((event) => {
                        const { day, month, year } = formatDate(event.event_date);
                        return (
                            <div
                                key={event.id}
                                className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
                            >
                                {/* Event Image */}
                                <div className="relative h-48 overflow-hidden">
                                    <img
                                        src={`/images/events/${event.slug}.jpg`}
                                        alt={event.title}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src =
                                                'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&h=300&fit=crop';
                                        }}
                                    />
                                    {/* Date Badge */}
                                    <div className="absolute top-4 left-4 bg-white rounded-lg px-3 py-2 shadow-md">
                                        <div className="text-2xl font-bold text-gray-900">{day}</div>
                                        <div className="text-xs text-gray-600">{month} {year}</div>
                                    </div>
                                </div>

                                {/* Event Content */}
                                <div className="p-6">
                                    <h3 className="text-xl font-bold text-gray-900 mb-4">
                                        {event.title}
                                    </h3>

                                    {/* Time */}
                                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                                        <Clock className="h-4 w-4" />
                                        <span className="text-sm">
                                            {formatTime(event.start_time)} - {formatTime(event.end_time)}
                                        </span>
                                    </div>

                                    {/* Location */}
                                    <div className="flex items-center gap-2 text-gray-600 mb-4">
                                        <MapPin className="h-4 w-4" />
                                        <span className="text-sm">
                                            {event.venue || event.location}
                                        </span>
                                    </div>

                                    {/* Price */}
                                    <div className="mb-4">
                                        <span className="text-sm text-gray-500">Price</span>
                                        <div className="text-xl font-bold text-[#6D182F]">
                                            {event.formatted_price_per_ticket}
                                        </div>
                                    </div>

                                    {/* Add to Cart Button */}
                                    <Button
                                        onClick={() => handleAddToCart(event)}
                                        disabled={!event.is_available}
                                        className="w-full bg-[#F4A460] hover:bg-[#E9967A] text-[#8B4513] font-semibold"
                                    >
                                        <ShoppingCart className="h-4 w-4 mr-2" />
                                        Add to Cart
                                    </Button>
                                </div>
                            </div>
                        );
                    })}
                </div>

                        {/* View All Events Button */}
                        <div className="text-center">
                            <Button
                                asChild
                                className="bg-[#6D182F] hover:bg-[#5a1426] text-white px-8 py-6 text-lg font-semibold shadow-lg"
                            >
                                <Link href="/events">
                                    View All Events
                                </Link>
                            </Button>
                        </div>
                    </>
                )}

                {/* Booking Modal */}
                {showBookingForm && selectedEvent && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
                            <h3 className="text-2xl font-bold text-gray-900 mb-4">
                                Book Tickets: {selectedEvent.title}
                            </h3>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            First Name
                                        </label>
                                        <input
                                            type="text"
                                            value={data.first_name}
                                            onChange={(e) => setData('first_name', e.target.value)}
                                            className="w-full rounded-md border border-gray-300 px-3 py-2"
                                            required
                                        />
                                        {errors.first_name && (
                                            <p className="text-sm text-red-600">{errors.first_name}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Last Name
                                        </label>
                                        <input
                                            type="text"
                                            value={data.last_name}
                                            onChange={(e) => setData('last_name', e.target.value)}
                                            className="w-full rounded-md border border-gray-300 px-3 py-2"
                                            required
                                        />
                                        {errors.last_name && (
                                            <p className="text-sm text-red-600">{errors.last_name}</p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className="w-full rounded-md border border-gray-300 px-3 py-2"
                                        required
                                    />
                                    {errors.email && (
                                        <p className="text-sm text-red-600">{errors.email}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        className="w-full rounded-md border border-gray-300 px-3 py-2"
                                        required
                                    />
                                    {errors.phone && (
                                        <p className="text-sm text-red-600">{errors.phone}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Number of Tickets
                                    </label>
                                    <select
                                        value={data.number_of_tickets}
                                        onChange={(e) => setData('number_of_tickets', e.target.value)}
                                        className="w-full rounded-md border border-gray-300 px-3 py-2"
                                        required
                                    >
                                        {[...Array(Math.min(10, selectedEvent.available_tickets || 10))].map((_, i) => (
                                            <option key={i + 1} value={i + 1}>
                                                {i + 1}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.number_of_tickets && (
                                        <p className="text-sm text-red-600">{errors.number_of_tickets}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Special Notes (Optional)
                                    </label>
                                    <textarea
                                        value={data.special_notes}
                                        onChange={(e) => setData('special_notes', e.target.value)}
                                        className="w-full rounded-md border border-gray-300 px-3 py-2"
                                        rows={3}
                                    />
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => {
                                            setShowBookingForm(false);
                                            reset();
                                        }}
                                        className="flex-1"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="flex-1 bg-[#6D182F] hover:bg-[#5a1426] text-white"
                                    >
                                        {processing ? 'Processing...' : 'Book Tickets'}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}

