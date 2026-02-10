import { usePage } from '@inertiajs/react';
import { SEOHead } from '@/components/seo-head';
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

interface SEOData {
    title: string;
    description?: string;
    keywords?: string;
    canonical?: string;
    ogImage?: string;
}

interface HomeProps {
    bestSellers?: Product[];
    products?: Product[];
    beersSpirits?: Product[];
    events?: Event[];
    testimonials?: Testimonial[];
    seo?: SEOData;
}

export default function Home({ bestSellers = [], products = [], beersSpirits = [], events = [], testimonials = [], seo }: HomeProps) {
    const { cms } = usePage<{ cms?: CmsData }>().props;
    const siteName = cms?.settings?.site_name || 'California Wines Kenya';
    const siteTagline = cms?.settings?.site_tagline || 'Premium Wines & Unforgettable Experiences';

    return (
        <PublicLayout>
            <SEOHead
                title={seo?.title || `${siteName} - ${siteTagline}`}
                description={seo?.description || 'Discover premium wines at KenyaCaliforniaWines. Shop our curated selection of fine wines, attend exclusive wine tasting events, and experience exceptional service.'}
                keywords={seo?.keywords || 'wine shop Kenya, premium wines, California wines, wine delivery Kenya'}
                canonical={seo?.canonical}
                ogImage={seo?.ogImage}
            />
            <HeroSection />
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
