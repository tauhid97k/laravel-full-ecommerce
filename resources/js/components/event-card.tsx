import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Clock, MapPin, Minus, Plus, ShoppingCart, Ticket, Zap } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { toast } from 'sonner';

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

interface EventCardProps {
    event: Event;
    showDescription?: boolean;
    onCartUpdate?: () => void;
}

export function EventCard({ event, showDescription = false, onCartUpdate }: EventCardProps) {
    const [addingToCart, setAddingToCart] = useState(false);
    const [quantity, setQuantity] = useState(1);

    const handleDecrease = () => {
        if (quantity > 1) {
            setQuantity(quantity - 1);
        }
    };

    const handleIncrease = () => {
        const max = event.available_tickets ? Math.min(event.available_tickets, 10) : 10;
        setQuantity(Math.min(max, quantity + 1));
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

    const handleAddToCart = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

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

                // Call optional callback
                if (onCartUpdate) {
                    onCartUpdate();
                }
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

    return (
        <Card className="overflow-hidden hover:shadow-lg transition-shadow h-full flex flex-col">
            {/* Event Image */}
            <div className="relative h-48 w-full overflow-hidden">
                <Link href={`/events/${event.slug}`}>
                    <img
                        src={event.featured_image_url || 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&h=300&fit=crop'}
                        alt={event.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&h=300&fit=crop';
                        }}
                    />
                </Link>
                {/* Date Badge */}
                <div className="absolute top-4 left-4 bg-white rounded-lg px-3 py-2 shadow-md">
                    <div className="text-2xl font-bold text-gray-900">{dateInfo.day}</div>
                    <div className="text-xs text-gray-600">{dateInfo.month} {dateInfo.year}</div>
                </div>
                {!event.is_available ? (
                    <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                        Sold Out
                    </div>
                ) : event.is_early_bird_active && (
                    <div className="absolute top-4 right-4 bg-amber-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                        <Zap className="h-3 w-3" />
                        Early Bird
                    </div>
                )}
            </div>

            <CardContent className="p-6 flex-1 flex flex-col">
                {/* Event Title */}
                <Link href={`/events/${event.slug}`}>
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 hover:text-[#6D182F] transition-colors">
                        {event.title}
                    </h3>
                </Link>

                {/* Short Description */}
                {showDescription && event.short_description && (
                    <p className="text-gray-600 mb-4 line-clamp-2 text-sm">
                        {event.short_description}
                    </p>
                )}

                {/* Event Details */}
                <div className="space-y-2 mb-4 flex-1">
                    {/* Time */}
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="h-4 w-4 text-[#6D182F]" />
                        <span>
                            {formatTime(event.start_time)} - {formatTime(event.end_time)}
                        </span>
                    </div>

                    {/* Location */}
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin className="h-4 w-4 text-[#6D182F]" />
                        <span className="line-clamp-1">
                            {event.venue ? `${event.venue}, ` : ''}{event.location}
                        </span>
                    </div>

                    {/* Price */}
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#6D182F]">
                        <Ticket className="h-4 w-4" />
                        {event.is_early_bird_active && event.early_bird_price_in_ksh ? (
                            <div className="flex flex-col">
                                <span className="text-amber-600">KShs {event.early_bird_price_in_ksh.toLocaleString()} <span className="text-xs font-normal">(Early Bird)</span></span>
                                <span className="text-xs text-gray-400 line-through">KShs {event.price_per_ticket_in_ksh.toLocaleString()}</span>
                            </div>
                        ) : (
                            <span>{event.formatted_price_per_ticket} per ticket</span>
                        )}
                    </div>

                    {/* Available Tickets */}
                    {event.available_tickets !== undefined && event.max_capacity && (
                        <div className="text-xs text-gray-500">
                            {event.available_tickets} of {event.max_capacity} tickets available
                        </div>
                    )}
                </div>

                {/* Add to Cart Button */}
                <div className="flex items-center gap-2 mt-auto">
                    <div className="flex items-center border border-gray-300 rounded-md">
                        <button
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleDecrease();
                            }}
                            disabled={quantity <= 1}
                            className="p-1.5 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Minus className="h-4 w-4" />
                        </button>
                        <input
                            type="number"
                            min="1"
                            max={event.available_tickets ? Math.min(event.available_tickets, 10) : 10}
                            value={quantity}
                            onChange={(e) => {
                                const max = event.available_tickets ? Math.min(event.available_tickets, 10) : 10;
                                const val = parseInt(e.target.value) || 1;
                                setQuantity(Math.min(Math.max(1, val), max));
                            }}
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                            className="w-10 text-center text-sm font-medium border-0 focus:outline-none focus:ring-0"
                        />
                        <button
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleIncrease();
                            }}
                            disabled={event.available_tickets ? quantity >= Math.min(event.available_tickets, 10) : quantity >= 10}
                            className="p-1.5 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Plus className="h-4 w-4" />
                        </button>
                    </div>

                    <Button
                        onClick={handleAddToCart}
                        disabled={!event.is_available || addingToCart}
                        className="flex-1 bg-[#6D182F] hover:bg-[#5a1426] text-white disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        {addingToCart ? 'Adding...' : event.is_available ? 'Add to Cart' : 'Sold Out'}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
