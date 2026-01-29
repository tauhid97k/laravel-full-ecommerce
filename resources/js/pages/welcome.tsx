import { Head } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { HeroSection } from '@/components/frontend/home/hero-section';

export default function Home() {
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
        </PublicLayout>
    );
}
