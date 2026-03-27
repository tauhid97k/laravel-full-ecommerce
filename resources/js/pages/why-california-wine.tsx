import PublicLayout from '@/layouts/public-layout';
import { SEOHead } from '@/components/seo-head';

interface CmsSection {
    id: number;
    key: string;
    title: string | null;
    description: string | null;
    image: string | null;
}

interface WhyCaliforniaWineProps {
    sections: Record<string, CmsSection>;
}

export default function WhyCaliforniaWine({ sections }: WhyCaliforniaWineProps) {
    const mainSection = sections?.why_california_wine_content;

    return (
        <PublicLayout>
            <SEOHead
                title="Why California Wine - California Wines By Rose"
                description="Discover why California wine is world-renowned. Learn about the quality, taste, and awards that make California wines stand out."
                canonical="https://wineshop.test/why-california-wine"
                keywords="California wine, why California wine, American wine quality, Napa Valley, Sonoma Valley"
            />

            {/* Hero Section */}
            <section className="bg-white py-12 md:py-16">
                <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
                        {/* Left - Title and Intro */}
                        <div>
                            <h1 className="text-4xl md:text-5xl font-bold text-[#6D182F] mb-6">
                                {mainSection?.title || 'Why California Wine'}
                            </h1>
                            <p className="text-gray-700 leading-relaxed text-lg">
                                The United States of America ranks 4th worldwide in terms of wine production; thanks to the substantial quantities produced in the Golden State of California.
                            </p>
                        </div>
                        {/* Right - Image */}
                        <div>
                            <img src="/images/why-california-wine.png" alt="California Wine" className="w-full h-auto rounded-lg shadow-lg" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Content Section */}
            <section className="bg-[#FCF9F4] py-12 md:py-16">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <p className="text-gray-700 leading-relaxed mb-8">
                            Thus when many people talk about California wine, they mostly discuss wines from Napa Valley and Sonoma Valley, forgetting that there are other noteworthy wine-producing regions like Santa Barbara, Santa Cruz, and California's Central Coast. However, when combined together, these California regions make up over 90% of the wine produced in the United States.
                        </p>

                        <h2 className="text-3xl md:text-4xl font-bold text-[#6D182F] mb-8">So Why Is California Wine That Well Liked?</h2>

                        {/* Reason 1 */}
                        <div className="mb-8">
                            <h3 className="text-xl font-bold text-[#A42062] mb-3">1. It Is Tasty And Flavorsome</h3>
                            <p className="text-gray-700 leading-relaxed">
                                California wine is big on fruit. The State's beautiful year-round climate allows the vineyards and grapes to produce some of the tastiest fruit flavors the world over. The fruity flavors of Californian wine are highly noticeable to the extent that even a first-time wine drinker can distinguish the taste and aromas from other wines.
                            </p>
                        </div>

                        {/* Reason 2 */}
                        <div className="mb-8">
                            <h3 className="text-xl font-bold text-[#A42062] mb-3">2. It Is Of High Quality</h3>
                            <p className="text-gray-700 leading-relaxed">
                                The California wine industry is over 250 years old. Over the years, the talented winemakers in California have incorporated tradition, art, science and innovation in coming up with quality wines. Additionally, the terrain, climate and geography of California is also ideal for wine growing, making the grapes produced stand out from the rest.
                            </p>
                        </div>

                        {/* Reason 3 */}
                        <div className="mb-8">
                            <h3 className="text-xl font-bold text-[#A42062] mb-3">3. It Has Won Awards And International Recognition</h3>
                            <p className="text-gray-700 leading-relaxed">
                                Over the years, the quality of California wine has greatly improved and this has led to more international recognition. In an event referred to as The Judgment of Paris, wines from Californian stunned the world by winning the wine contest in both the white and red wine categories. In 2006, in a blind-tasting event dubbed as the Rematch of the Century, the same California wines were re-tasted and emerged the winner. Shock hit everyone yet again at the 2013 Tête de Cuvée when California Sparkling Wines carried the day. And in recognition and appreciation of these award-winning sparkling wines, every U.S presidential administration has served them at the White House at official state events, since 1972.
                            </p>
                        </div>

                        {/* Reason 4 */}
                        <div className="mb-8">
                            <h3 className="text-xl font-bold text-[#A42062] mb-3">4. There Is Choice And Variety</h3>
                            <p className="text-gray-700 leading-relaxed">
                                Although Chardonnay is California's leading wine by volumes produced, Napa valley also produces flavorsome Merlot and Cabernet Sauvignon. Sonoma area is recognized for its Pinot Noir, Zinfandel and sparkling wines. In a nutshell, there are a plethora of great varietals for every kind of wine enthusiast in California.
                            </p>
                        </div>

                        {/* Closing */}
                        <p className="text-gray-700 leading-relaxed font-medium">
                            While California is the largest producer of American wine, many other states produce wine too, but in smaller quantities starting with Washington, Oregon and New York state in that order.
                        </p>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
