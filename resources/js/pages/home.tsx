import { Head, usePage } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { HeroSection } from '@/components/hero-section';
import { FeaturesSection } from '@/components/features-section';
import { ProductCarousel } from '@/components/product-carousel';
import { ProductGridSection } from '@/components/product-grid-section';
import { ExploreWinesSection } from '@/components/explore-wines-section';
import { WineLoungeSection } from '@/components/wine-lounge-section';
import { OurStorySection } from '@/components/our-story-section';
import { CustomerTestimonialsSection } from '@/components/customer-testimonials-section';
import { VisitOurShopsSection } from '@/components/visit-our-shops-section';
import { UpcomingEventsSection } from '@/components/upcoming-events-section';
import { type Product } from '@/types/models';
import type { CmsData } from '@/types/cms';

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

interface Testimonial {
    id: number;
    name: string;
    text: string;
    location?: string;
    avatar?: string;
    rating: number;
}

interface HomeProps {
    bestSellers?: Product[];
    products?: Product[];
    categories?: Array<{ id: number; name: string; slug: string }>;
    events?: Event[];
    testimonials?: Testimonial[];
}

export default function Home({ bestSellers = [], products = [], categories = [], events = [], testimonials = [] }: HomeProps) {
    const { cms } = usePage<{ cms?: CmsData }>().props;
    const siteName = cms?.settings?.site_name || 'California Wines Kenya';
    const siteTagline = cms?.settings?.site_tagline || 'Premium Wines & Unforgettable Experiences';

    return (
        <PublicLayout>
            <Head title={`${siteName} - ${siteTagline}`}>
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600"
                    rel="stylesheet"
                />
            </Head>
            <HeroSection />
            <FeaturesSection />
            {bestSellers.length > 0 && (
                <ProductCarousel products={bestSellers} />
            )}
            {products.length > 0 && (
                <ExploreWinesSection products={products} />
            )}
            <WineLoungeSection />
            {products.length > 0 && (
                <ProductGridSection products={products} categories={categories} />
            )}
            <UpcomingEventsSection events={events} />
            <OurStorySection />
            <CustomerTestimonialsSection testimonials={testimonials} />
            <VisitOurShopsSection />
        </PublicLayout>
    );
}
