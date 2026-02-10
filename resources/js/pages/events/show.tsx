import { Link, router } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar, Clock, MapPin, Ticket, ArrowLeft, ShoppingCart, Zap } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { SEOHead } from '@/components/seo-head';

interface Event {
    id: number;
    title: string;
    slug: string;
    description: string;
    short_description?: string;
    event_date: string;
    start_time: string;
    end_time: string;
    location: string;
    venue?: string;
    price_per_ticket: number;
    price_per_ticket_in_ksh: number;
    formatted_price_per_ticket: string;
    early_bird_type?: string | null;
    early_bird_price?: number | null;
    early_bird_price_in_ksh?: number | null;
    early_bird_ends_at?: string | null;
    early_bird_ticket_limit?: number | null;
    is_early_bird_active?: boolean;
    max_capacity?: number;
    available_tickets?: number;
    is_available: boolean;
    featured_image_url?: string | null;
}

interface SEOData {
    title: string;
    description?: string;
    keywords?: string;
    canonical?: string;
    ogImage?: string;
    ogType?: 'website' | 'article' | 'product' | 'event';
}

interface EventShowProps {
    event: Event;
    seo?: SEOData;
}

export default function EventShow({ event, seo }: EventShowProps) {
    const [addingToCart, setAddingToCart] = useState(false);
    const [quantity, setQuantity] = useState(1);

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const day = date.getDate();
        const month = date.toLocaleString('en-US', { month: 'long' });
        const year = date.getFullYear();
        const dayOfWeek = date.toLocaleString('en-US', { weekday: 'long' });
        return { day, month, year, dayOfWeek, fullDate: date };
    };

    const formatTime = (timeString: string) => {
        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    const handleAddToCart = async () => {
        if (!event.is_available) {
            toast.error('This event is not available for booking');
            return;
        }

        if (addingToCart) return;

        setAddingToCart(true);

        try {
            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content');

            const response = await fetch('/cart/event', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken || '',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    event_id: event.id,
                    quantity: quantity,
                }),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                toast.success(data.message || 'Event added to cart');

                // Refresh cart count in header
                fetch('/cart/count')
                    .then(res => res.json())
                    .then(data => {
                        window.dispatchEvent(new CustomEvent('cart-updated', { detail: { count: data.count } }));
                    })
                    .catch(() => {});

                // Redirect to cart
                router.visit('/cart');
            } else {
                toast.error(data.message || 'Failed to add event to cart');
            }
        } catch {
            toast.error('Failed to add event to cart. Please try again.');
        } finally {
            setAddingToCart(false);
        }
    };

    const dateInfo = formatDate(event.event_date);
    const maxQuantity = event.available_tickets ? Math.min(event.available_tickets, 10) : 10;

    return (
        <PublicLayout>
            <SEOHead
                title={seo?.title || event.title}
                description={seo?.description}
                keywords={seo?.keywords}
                canonical={seo?.canonical}
                ogImage={seo?.ogImage || event.featured_image_url || undefined}
                ogType="event"
            />

            {/* Hero Section */}
            <section className="relative bg-gradient-to-r from-[#6D182F] to-[#A42062] py-8 lg:py-12">
                <div className="container mx-auto px-4">
                    <Button
                        asChild
                        variant="ghost"
                        className="mb-6 text-white hover:bg-white/20"
                    >
                        <Link href="/events">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Events
                        </Link>
                    </Button>
                </div>
            </section>

            {/* Main Content */}
            <article className="py-12 lg:py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
                        {/* Main Content */}
                        <div className="lg:col-span-2">
                            {/* Featured Image */}
                            {event.featured_image_url && (
                                <div className="mb-8 rounded-lg overflow-hidden">
                                    <img
                                        src={event.featured_image_url}
                                        alt={event.title}
                                        className="w-full h-[400px] object-cover"
                                    />
                                </div>
                            )}

                            {/* Event Header */}
                            <header className="mb-8 bg-white rounded-lg p-6">
                                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                                    {event.title}
                                </h1>

                                {event.short_description && (
                                    <p className="text-xl text-gray-600 mb-6">
                                        {event.short_description}
                                    </p>
                                )}

                                {/* Event Details Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="flex-shrink-0 w-12 h-12 bg-[#6D182F]/10 rounded-lg flex items-center justify-center">
                                            <Calendar className="h-6 w-6 text-[#6D182F]" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Date</p>
                                            <p className="font-semibold text-gray-900">
                                                {dateInfo.dayOfWeek}, {dateInfo.month} {dateInfo.day}, {dateInfo.year}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="flex-shrink-0 w-12 h-12 bg-[#6D182F]/10 rounded-lg flex items-center justify-center">
                                            <Clock className="h-6 w-6 text-[#6D182F]" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Time</p>
                                            <p className="font-semibold text-gray-900">
                                                {formatTime(event.start_time)} - {formatTime(event.end_time)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="flex-shrink-0 w-12 h-12 bg-[#6D182F]/10 rounded-lg flex items-center justify-center">
                                            <MapPin className="h-6 w-6 text-[#6D182F]" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Location</p>
                                            <p className="font-semibold text-gray-900">
                                                {event.venue ? `${event.venue}, ` : ''}{event.location}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="flex-shrink-0 w-12 h-12 bg-[#6D182F]/10 rounded-lg flex items-center justify-center">
                                            <Ticket className="h-6 w-6 text-[#6D182F]" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Price</p>
                                            {event.is_early_bird_active && event.early_bird_price_in_ksh ? (
                                                <div>
                                                    <p className="font-semibold text-amber-600">
                                                        KShs {event.early_bird_price_in_ksh.toLocaleString()} per ticket
                                                        <span className="ml-2 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Early Bird</span>
                                                    </p>
                                                    <p className="text-sm text-gray-400 line-through">
                                                        KShs {event.price_per_ticket_in_ksh.toLocaleString()}
                                                    </p>
                                                </div>
                                            ) : (
                                                <p className="font-semibold text-gray-900">
                                                    {event.formatted_price_per_ticket} per ticket
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Availability Info */}
                                {event.available_tickets !== undefined && event.max_capacity && (
                                    <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                                        <p className="text-sm text-gray-600 mb-1">Tickets Available</p>
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                                                <div
                                                    className="bg-[#6D182F] h-2 rounded-full"
                                                    style={{
                                                        width: `${(event.available_tickets / event.max_capacity) * 100}%`,
                                                    }}
                                                />
                                            </div>
                                            <span className="text-sm font-semibold text-gray-900">
                                                {event.available_tickets} / {event.max_capacity}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </header>

                            {/* Event Description */}
                            <div className="bg-white rounded-lg p-6 mb-8">
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">About This Event</h2>
                                <div
                                    className="prose prose-lg max-w-none text-gray-700"
                                    dangerouslySetInnerHTML={{ __html: event.description }}
                                />
                            </div>
                        </div>

                        {/* Sidebar - Booking Card */}
                        <div className="lg:col-span-1">
                            <Card className="sticky top-8">
                                <CardContent className="p-6">
                                    <h3 className="text-xl font-bold text-gray-900 mb-4">Book Your Tickets</h3>

                                    <div className="space-y-4 mb-6">
                                        {event.is_early_bird_active && event.early_bird_price_in_ksh && (
                                            <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                                                <Zap className="h-5 w-5 text-amber-600" />
                                                <div>
                                                    <p className="text-sm font-semibold text-amber-800">Early Bird Special!</p>
                                                    <p className="text-xs text-amber-600">
                                                        {event.early_bird_type === 'date' && event.early_bird_ends_at &&
                                                            `Ends ${new Date(event.early_bird_ends_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                                                        }
                                                        {event.early_bird_type === 'quota' && event.early_bird_ticket_limit &&
                                                            `Limited to first ${event.early_bird_ticket_limit} tickets`
                                                        }
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-600">Price per ticket</span>
                                            <div className="text-right">
                                                {event.is_early_bird_active && event.early_bird_price_in_ksh ? (
                                                    <>
                                                        <span className="text-2xl font-bold text-amber-600">
                                                            KShs {event.early_bird_price_in_ksh.toLocaleString()}
                                                        </span>
                                                        <span className="block text-sm text-gray-400 line-through">
                                                            KShs {event.price_per_ticket_in_ksh.toLocaleString()}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="text-2xl font-bold text-[#6D182F]">
                                                        {event.formatted_price_per_ticket}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {event.is_available && (
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Quantity
                                                </label>
                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                                        disabled={quantity <= 1}
                                                    >
                                                        -
                                                    </Button>
                                                    <span className="flex-1 text-center font-semibold">{quantity}</span>
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                                                        disabled={quantity >= maxQuantity}
                                                    >
                                                        +
                                                    </Button>
                                                </div>
                                                {event.available_tickets && (
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        Max {maxQuantity} tickets per booking
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        <div className="pt-4 border-t">
                                            <div className="flex justify-between items-center mb-4">
                                                <span className="text-lg font-semibold text-gray-900">Total</span>
                                                <span className={`text-2xl font-bold ${event.is_early_bird_active ? 'text-amber-600' : 'text-[#6D182F]'}`}>
                                                    KShs {((event.is_early_bird_active && event.early_bird_price_in_ksh ? event.early_bird_price_in_ksh : event.price_per_ticket_in_ksh) * quantity).toLocaleString()}
                                                </span>
                                            </div>

                                            <Button
                                                className="w-full bg-[#6D182F] hover:bg-[#5a1426] text-white"
                                                size="lg"
                                                onClick={handleAddToCart}
                                                disabled={!event.is_available || addingToCart}
                                            >
                                                {addingToCart ? (
                                                    'Adding...'
                                                ) : event.is_available ? (
                                                    <>
                                                        <ShoppingCart className="mr-2 h-5 w-5" />
                                                        Add to Cart
                                                    </>
                                                ) : (
                                                    'Sold Out'
                                                )}
                                            </Button>
                                        </div>
                                    </div>

                                    {!event.is_available && (
                                        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                                            <p className="text-sm text-red-800 font-medium">
                                                This event is currently sold out or not available for booking.
                                            </p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </article>
        </PublicLayout>
    );
}
