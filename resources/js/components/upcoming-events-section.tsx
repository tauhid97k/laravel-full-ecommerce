import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Clock, MapPin, ShoppingCart } from 'lucide-react';
import { Link } from '@inertiajs/react';
import type { Swiper as SwiperType } from 'swiper';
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
    max_capacity?: number;
    available_tickets?: number;
    is_available: boolean;
    featured_image_url?: string | null;
}

interface UpcomingEventsSectionProps {
    events?: Event[];
}

export function UpcomingEventsSection({ events = [] }: UpcomingEventsSectionProps) {
    const swiperRef = useRef<SwiperType | null>(null);
    const [addingEventId, setAddingEventId] = useState<number | null>(null);
    const [isClient, setIsClient] = useState(() => typeof window !== 'undefined');
    const [swiperReady, setSwiperReady] = useState(false);
    const [swiperModules, setSwiperModules] = useState<{
        Swiper: any;
        SwiperSlide: any;
        Navigation: any;
    } | null>(null);

    useEffect(() => {
        if (!isClient || swiperModules) return;

        // Dynamically import Swiper only on client side - load all together
        Promise.all([
            import('swiper/react'),
            import('swiper/modules')
        ]).then(([reactModule, modulesModule]) => {
            try {
                setSwiperModules({
                    Swiper: reactModule.Swiper,
                    SwiperSlide: reactModule.SwiperSlide,
                    Navigation: modulesModule.Navigation,
                });
                setSwiperReady(true);
            } catch (error) {
                console.error('Failed to initialize Swiper modules:', error);
            }
        }).catch((error) => {
            console.error('Failed to load Swiper:', error);
        });
    }, [isClient, swiperModules]);

    const handleAddToCart = async (event: Event, quantity: number = 1) => {
        if (!event.is_available) {
            toast.error('This event is not available for booking');
            return;
        }

        if (addingEventId === event.id) return;

        setAddingEventId(event.id);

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
                        // Dispatch custom event to update header
                        window.dispatchEvent(new CustomEvent('cart-updated', { detail: { count: data.count } }));
                    })
                    .catch(() => {});
            } else {
                toast.error(data.message || 'Failed to add event to cart');
            }
        } catch (error) {
            toast.error('Failed to add event to cart. Please try again.');
        } finally {
            setAddingEventId(null);
        }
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

    if (events.length === 0) {
        return null;
    }

    return (
        <section className="py-16 md:py-24">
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

                {/* Swiper Carousel */}
                <div className="relative mb-8">
                    {isClient && swiperReady && swiperModules ? (
                        <>
                            <swiperModules.Swiper
                                onSwiper={(swiper) => {
                                    swiperRef.current = swiper;
                                }}
                                modules={[swiperModules.Navigation]}
                        navigation={{
                            nextEl: '.swiper-button-next-events',
                            prevEl: '.swiper-button-prev-events',
                        }}
                        spaceBetween={24}
                        slidesPerView={1}
                        breakpoints={{
                            640: {
                                slidesPerView: 2,
                            },
                            1024: {
                                slidesPerView: 3,
                            },
                            1280: {
                                slidesPerView: 4,
                            },
                        }}
                        className="!pb-12"
                    >
                        {events.map((event) => {
                            const { day, month, year } = formatDate(event.event_date);
                            return (
                                <swiperModules.SwiperSlide key={event.id}>
                                    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-lg hover:shadow-xl transition-shadow h-full flex flex-col">
                                        {/* Event Image */}
                                        <div className="relative h-48 overflow-hidden">
                                            <img
                                                src={event.featured_image_url || `/images/events/${event.slug}.png`}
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
                                        <div className="p-6 flex-1 flex flex-col">
                                            <h3 className="text-lg font-bold text-gray-900 mb-4 h-12 line-clamp-2">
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
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    handleAddToCart(event, 1);
                                                }}
                                                disabled={!event.is_available || addingEventId === event.id}
                                                className="w-full bg-[#F4A460] hover:bg-[#E9967A] text-[#6D182F] font-bold mt-auto disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <ShoppingCart className="size-4 mr-2" />
                                                {addingEventId === event.id ? 'Adding...' : 'Add to Cart'}
                                            </Button>
                                        </div>
                                    </div>
                                </swiperModules.SwiperSlide>
                            );
                        })}
                            </swiperModules.Swiper>

                            {/* Custom Navigation Buttons */}
                            <button
                                onClick={() => swiperRef.current?.slidePrev()}
                                className="swiper-button-prev-events absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 -translate-x-6 hidden lg:flex items-center justify-center cursor-pointer"
                                aria-label="Previous"
                            >
                                <svg
                                    className="h-6 w-6 text-gray-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M15 19l-7-7 7-7"
                                    />
                                </svg>
                            </button>
                            <button
                                onClick={() => swiperRef.current?.slideNext()}
                                className="swiper-button-next-events absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 translate-x-6 hidden lg:flex items-center justify-center cursor-pointer"
                                aria-label="Next"
                            >
                                <svg
                                    className="h-6 w-6 text-[#6D182F]"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M9 5l7 7-7 7"
                                    />
                                </svg>
                            </button>
                        </>
                    ) : (
                        // Fallback grid for SSR
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {events.map((event) => {
                                const { day, month, year } = formatDate(event.event_date);
                                return (
                                    <div key={event.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-lg hover:shadow-xl transition-shadow h-full flex flex-col">
                                        {/* Event Image */}
                                        <div className="relative h-48 overflow-hidden">
                                            <img
                                                src={event.featured_image_url || `/images/events/${event.slug}.png`}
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
                                        <div className="p-6 flex-1 flex flex-col">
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
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    handleAddToCart(event, 1);
                                                }}
                                                disabled={!event.is_available || addingEventId === event.id}
                                                className="w-full bg-[#F4A460] hover:bg-[#E9967A] text-[#8B4513] font-semibold mt-auto disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <ShoppingCart className="h-4 w-4 mr-2" />
                                                {addingEventId === event.id ? 'Adding...' : 'Add to Cart'}
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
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
            </div>
        </section>
    );
}
