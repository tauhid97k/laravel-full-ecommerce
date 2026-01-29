import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import type { Swiper as SwiperType } from 'swiper';
import type { SwiperProps, SwiperSlideProps } from 'swiper/react';
import { EventCard } from '@/components/event-card';

type SwiperComponent = React.FC<SwiperProps & { children?: React.ReactNode }>;
type SwiperSlideComponent = React.FC<SwiperSlideProps & { children?: React.ReactNode }>;
type SwiperModule = typeof import('swiper/modules').Navigation;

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

interface UpcomingEventsSectionProps {
    events?: Event[];
}

export function UpcomingEventsSection({ events = [] }: UpcomingEventsSectionProps) {
    const swiperRef = useRef<SwiperType | null>(null);
    const [isClient] = useState(() => typeof window !== 'undefined');
    const [swiperReady, setSwiperReady] = useState(false);
    const [swiperModules, setSwiperModules] = useState<{
        Swiper: SwiperComponent;
        SwiperSlide: SwiperSlideComponent;
        Navigation: SwiperModule;
        Autoplay: SwiperModule;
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
                    Swiper: reactModule.Swiper as SwiperComponent,
                    SwiperSlide: reactModule.SwiperSlide as SwiperSlideComponent,
                    Navigation: modulesModule.Navigation,
                    Autoplay: modulesModule.Autoplay,
                });
                setSwiperReady(true);
            } catch (error) {
                console.error('Failed to initialize Swiper modules:', error);
            }
        }).catch((error) => {
            console.error('Failed to load Swiper:', error);
        });
    }, [isClient, swiperModules]);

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
                                onSwiper={(swiper: SwiperType) => {
                                    swiperRef.current = swiper;
                                }}
                                modules={[swiperModules.Navigation, swiperModules.Autoplay]}
                        navigation={{
                            nextEl: '.swiper-button-next-events',
                            prevEl: '.swiper-button-prev-events',
                        }}
                        spaceBetween={24}
                        slidesPerView={1}
                        loop={true}
                        autoplay={{
                            delay: 5000,
                            disableOnInteraction: false,
                        }}
                        breakpoints={{
                            640: {
                                slidesPerView: 2,
                            },
                            1024: {
                                slidesPerView: 3,
                            },
                            1280: {
                                slidesPerView: 3,
                            },
                        }}
                        className="!pb-12"
                    >
                        {events.map((event) => (
                            <swiperModules.SwiperSlide key={event.id}>
                                <EventCard event={event} />
                            </swiperModules.SwiperSlide>
                        ))}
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
                            {events.map((event) => (
                                <EventCard key={event.id} event={event} />
                            ))}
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
