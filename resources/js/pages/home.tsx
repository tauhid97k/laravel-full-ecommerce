import { Head, usePage } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { HeroSection } from '@/components/frontend/home/hero-section';
import { FeaturesSection } from '@/components/frontend/home/features-section';
import { ProductCarousel } from '@/components/frontend/home/product-carousel';
import { ProductGridSection } from '@/components/frontend/home/product-grid-section';
import { ExploreWinesSection } from '@/components/frontend/home/explore-wines-section';
import { WineLoungeSection } from '@/components/frontend/home/wine-lounge-section';
import { OurStorySection } from '@/components/frontend/home/our-story-section';
import { CustomerTestimonialsSection } from '@/components/frontend/home/customer-testimonials-section';
import { VisitOurShopsSection } from '@/components/frontend/home/visit-our-shops-section';
import { UpcomingEventsSection } from '@/components/frontend/home/upcoming-events-section';
import { OffersSection } from '@/components/frontend/home/offers-section';
import { type Product } from '@/types/models';
import type { CmsData } from '@/types/cms';

interface OrderOffer {
    id: number;
    order_number: number;
    discount_percentage: string;
    title: string | null;
    description: string | null;
    color: string | null;
}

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

interface Testimonial {
    id: number;
    name: string;
    text: string;
    location: string;
    avatar?: string;
    rating: number;
}

interface HomeProps {
    bestSellers?: Product[];
    products?: Product[];
    beersSpirits?: Product[];
    events?: Event[];
    testimonials?: Testimonial[];
    offers?: OrderOffer[];
    offersVisible?: boolean;
}

export default function Home({ bestSellers = [], products = [], beersSpirits = [], events = [], testimonials = [], offers = [], offersVisible = true }: HomeProps) {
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
            {offersVisible && offers.length > 0 && (
                <OffersSection offers={offers} />
            )}
            <FeaturesSection />
            {bestSellers.length > 0 && (
                <ProductCarousel products={bestSellers} />
            )}
            {products.length > 0 && (
                <ExploreWinesSection products={products} />
            )}
            <WineLoungeSection />
            <UpcomingEventsSection events={events} />
            {beersSpirits.length > 0 && (
                <ProductGridSection products={beersSpirits} />
            )}
            <OurStorySection />
            <CustomerTestimonialsSection testimonials={testimonials} />
            <VisitOurShopsSection />
        </PublicLayout>
    );
}
