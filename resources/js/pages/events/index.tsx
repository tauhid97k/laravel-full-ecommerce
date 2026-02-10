import PublicLayout from '@/layouts/public-layout';
import { SEOHead } from '@/components/seo-head';
import { EventCard } from '@/components/event-card';
import { Calendar } from 'lucide-react';

interface Event {
    id: number;
    title: string;
    slug: string;
    short_description?: string;
    description?: string;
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

interface EventsIndexProps {
    events: Event[];
}

export default function EventsIndex({ events }: EventsIndexProps) {

    return (
        <PublicLayout>
            <SEOHead
                title="Wine Events & Experiences - KenyaCaliforniaWines"
                description="Join our exclusive wine tasting events, masterclasses, and special experiences. Discover premium wines and learn from experts at KenyaCaliforniaWines."
                canonical="https://wineshop.test/events"
                keywords="wine events, wine tasting Kenya, wine masterclass, wine experiences"
            />

            {/* Hero Section */}
            <section className="relative bg-gradient-to-r from-[#6D182F] to-[#A42062] py-12 lg:py-16 overflow-hidden">
                <div className="container mx-auto px-4 relative z-10">
                    <div className="max-w-3xl mx-auto text-center">
                        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
                            <Calendar className="h-5 w-5 text-white" />
                            <span className="text-white font-medium">Upcoming Events</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
                            Wine Events & Experiences
                        </h1>
                        <p className="text-xl text-white/90 mb-8">
                            Join us for exclusive wine tasting experiences, masterclasses, and special events
                        </p>
                    </div>
                </div>
            </section>

            {/* Events Grid */}
            <section className="py-12 lg:py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    {events.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {events.map((event) => (
                                <EventCard key={event.id} event={event} showDescription={true} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
                            <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">No upcoming events</h3>
                            <p className="text-gray-600 mb-4">
                                Check back soon for new wine tasting experiences and masterclasses!
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
