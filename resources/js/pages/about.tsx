import PublicLayout from '@/layouts/public-layout';
import { SEOHead } from '@/components/seo-head';

interface CmsSection {
    id: number;
    key: string;
    title: string | null;
    description: string | null;
    image: string | null;
}

interface AboutProps {
    sections: Record<string, CmsSection>;
}

export default function About({ sections }: AboutProps) {
    const heroSection = sections?.about_hero;
    const founderSection = sections?.meet_founder;
    const whyCaliforniaSection = sections?.why_california;

    return (
        <PublicLayout>
            <SEOHead
                title="About Us - California Wines By Rose"
                description="Like all good Ideas, California wines by Rose was conceptualized out of great love; a great love and desire of sharing a passion and taste of North America's wines with Kenya."
                canonical="https://wineshop.test/about"
                keywords="about us, Kenya wines, premium wines, wine shop Kenya, California wines, Rose Musyoka"
            />

            {/* Hero Section */}
            <section className="bg-[#FCF9F4] py-16 md:py-24">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto text-center">
                        <h1 className="text-4xl md:text-5xl font-bold text-[#6D182F] mb-6">
                            {heroSection?.title || 'About California Wines By Rose'}
                        </h1>
                        <div
                            className="text-lg md:text-xl text-gray-700 leading-relaxed [&>p]:mb-4"
                            dangerouslySetInnerHTML={{
                                __html: heroSection?.description || '<p>Like all good Ideas, California wines by Rose was conceptualized out of great love; a great love and desire of sharing a passion and taste of North America\'s wines with Kenya.</p><p>California wines by Rose has partnered with well-known wineries and family-owned winemakers in the State of California, Washington, and Oregon, to exclusively import, distribute, and sell their wines in the East and Central African region, with a focus on Kenya – the native home of Rose Musyoka, the founder of California Wines by Rose.</p>'
                            }}
                        />
                        <a href="/california-wines-rose" className="inline-block mt-6 px-8 py-3 bg-[#6D182F] text-white font-semibold rounded-lg hover:bg-[#5a1326] transition-colors">
                            Read More
                        </a>
                    </div>
                </div>
            </section>

            {/* Meet Rose Section */}
            <section className="bg-white py-16 md:py-24">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div>
                                {founderSection?.image ? (
                                    <img
                                        src={founderSection.image}
                                        alt="Rose Musyoka - Founder"
                                        className="w-full rounded-lg shadow-lg"
                                    />
                                ) : (
                                    <div className="aspect-square bg-gradient-to-br from-[#A42062] to-[#6D182F] rounded-lg flex items-center justify-center">
                                        <span className="text-white text-6xl font-bold">R</span>
                                    </div>
                                )}
                            </div>
                            <div>
                                <h2 className="text-3xl md:text-4xl font-bold text-[#6D182F] mb-6">
                                    {founderSection?.title || 'Meet Rose – Founder, Director And Owner'}
                                </h2>
                                <div
                                    className="text-gray-700 leading-relaxed [&>p]:mb-4"
                                    dangerouslySetInnerHTML={{
                                        __html: founderSection?.description || '<p>I\'m not a wine sommelier. I just know and enjoy a good glass of wine. And I love it even more if it\'s from California or Washington State. Although I\'ve had no involvement or training in the wine industry other than as a consumer, you may call me a wine enthusiast. During the time that I\'ve been enjoying wine, I\'ve learned a thing or two about wine, among them, that wine is about relationships and sharing.</p>'
                                    }}
                                />
                                <a href="/meet-rose" className="inline-block mt-6 px-8 py-3 bg-[#6D182F] text-white font-semibold rounded-lg hover:bg-[#5a1326] transition-colors">
                                    Read More
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why California Wine Section */}
            <section className="bg-[#FCF9F4] py-16 md:py-24">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto text-center">
                        <h2 className="text-3xl md:text-4xl font-bold text-[#6D182F] mb-6">
                            {whyCaliforniaSection?.title || 'Why California Wine'}
                        </h2>
                        <div
                            className="text-lg text-gray-700 leading-relaxed [&>p]:mb-4"
                            dangerouslySetInnerHTML={{
                                __html: whyCaliforniaSection?.description || '<p>The United States of America (USA) as a country ranks 4th worldwide in terms of wine production; thanks to the substantial quantities produced in the Golden State of California and other smaller wine-grape growing states.</p>'
                            }}
                        />
                        <a href="/why-california-wine" className="inline-block mt-6 px-8 py-3 bg-[#6D182F] text-white font-semibold rounded-lg hover:bg-[#5a1326] transition-colors">
                            Read More
                        </a>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}

