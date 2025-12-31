import { Head } from '@inertiajs/react';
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
import { type Product } from '@/types/models';

interface HomeProps {
    bestSellers?: Product[];
    products?: Product[];
    categories?: Array<{ id: number; name: string; slug: string }>;
}

export default function Home({ bestSellers = [], products = [], categories = [] }: HomeProps) {
    return (
        <PublicLayout>
            <Head title="Home">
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
            <OurStorySection />
            <CustomerTestimonialsSection />
            <VisitOurShopsSection />
        </PublicLayout>
    );
}
