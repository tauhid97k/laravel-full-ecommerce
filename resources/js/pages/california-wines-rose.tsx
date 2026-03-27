import PublicLayout from '@/layouts/public-layout';
import { SEOHead } from '@/components/seo-head';

interface CmsSection {
    id: number;
    key: string;
    title: string | null;
    description: string | null;
    image: string | null;
}

interface CaliforniaWinesRoseProps {
    sections: Record<string, CmsSection>;
}

export default function CaliforniaWinesRose({ sections }: CaliforniaWinesRoseProps) {
    const mainSection = sections?.california_wines_rose_content;

    return (
        <PublicLayout>
            <SEOHead
                title="California Wines By Rose - Premium American Wines in Kenya"
                description="California Wines by Rose imports and distributes premium wines from California, Washington, and Oregon to Kenya. Discover our selection of fine American wines."
                canonical="https://wineshop.test/california-wines-rose"
                keywords="California wines, American wines Kenya, wine import Kenya, Rose Musyoka, premium wines Nairobi"
            />

            {/* Hero Section with Image and Text */}
            <section className="bg-white py-12 md:py-16">
                <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-2 gap-12 items-start max-w-5xl mx-auto mb-16">
                        {/* Left - Rose Image */}
                        <div>
                            <img src="/images/story-1.png" alt="Rose Story" className="w-full h-auto" />
                        </div>
                        {/* Right - Text */}
                        <div>
                            <p className="text-gray-700 leading-relaxed">
                                Like all good ideas, California Wines by Rose was conceptualized out of great love; a great love and desire of sharing a passion and taste of North America’s wines with Kenya.
                            </p>
                            <p className="text-gray-700 leading-relaxed mt-4">
                                California Wines by Rose has partnered with well-known wineries and family-owned winemakers in the State of California, Washington, and Oregon, to exclusively import, distribute, and sell their wines in the East and Central African region, with a focus on Kenya – the native home of Rose Musyoka, the founder of California Wines by Rose.
                            </p>
                            <p className="text-gray-700 leading-relaxed mt-4">
                                We sell these wines in retail to individual customers and in wholesale to establishments such as: Wines & Spirits Shops, Hotels & Restaurants, Wine bars & Pubs, Grocery Shops & Supermarkets, Event organizers, Members & Private clubs, Corporate companies for gifting, events and functions.
                            </p>
                            <p className="text-gray-700 leading-relaxed mt-4">
                                From Cabernet Sauvignons and Merlots to Pinot Noirs and Chardonnays,  American wines are of the highest quality – they are renowned worldwide, and have won various awards and accolades. Indisputably, a favorable grape growing climate, soil and the zeal of California winemakers to experiment, explore and make great wine, accounts to this repute. It’s also worthy to note that the United States of America (USA) is the 4th largest producer of wine in the world.
                            </p>
                        </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-12 items-start max-w-5xl mx-auto ">

                        {/* Left - Text */}
                        <div>
                            <p className="text-gray-700 leading-relaxed">
                                Our main mission is to avail these specially-selected wines to you, with ease. We ensure that you are only a few clicks away from having your favorite American wines at your doorstep. If you buy online here at our store, we will be very pleased to pack your wine and send the order immediately to you wherever you are in Nairobi and Kenya. We can arrange for delivery too to other parts of Kenya. Plus you can pay online securely and conveniently, using a debit or credit card – Visa/Master card, AMEX, M-Pesa, and Airtel Money.
                            </p>
                            <p className="text-gray-700 leading-relaxed mt-4">
                                And when you are out and about in the city, you may pay us a visit at our California Wines by Rose wineshop that is located in Kenrail Towers – Mezzanine 3, Westlands, Nairobi and taste some wine. From fine American wines to everyday wines that you won’t get anywhere else in Kenya, we promise to delight your palette and taste buds with our selection of great value California, Washington  and Oregon State wines.
                            </p>
                            <p className="text-gray-700 leading-relaxed mt-4">
                                More recently, we’ve expanded our wine portfolio to include semi-sweet wines from the Republic of Georgia. Our happiness is to you – enjoy our wine selection and maybe, even become an ambassador of American wine or Geogian wine among your family and friends. And when not at home, you can enjoy our California wines which are now found at select hotels, restaurants, fine bars and retail outlets around Nairobi and Kenya.
                            </p>
                            <p className="text-gray-700 leading-relaxed mt-4">
                                Ernest Hemingway once said, “Wine is the most civilized thing in the world“. Therefore, if you shall just drink a little, be civil and share your favorite bottle with someone. Indulge well. Drink Georgian, California, Washington or Oregon State wine in Kenya as we discover great wines together.
                            </p>
                        </div>
                        {/* Right - Rose Image */}
                        <div>
                            <img src="/images/story-2.png" alt="Rose Story" className="w-full h-auto" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Wine Shop Images Section */}
            <section className="bg-[#FCF9F4] py-12 md:py-16">
                <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="rounded-lg overflow-hidden shadow-lg">
                            <img
                                src="/images/wine-shop-1.jpg"
                                alt="California Wines by Rose Shop"
                                className="w-full h-64 md:h-80 object-cover"
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                }}
                            />
                        </div>
                        <div className="rounded-lg overflow-hidden shadow-lg">
                            <img
                                src="/images/wine-shop-2.jpg"
                                alt="California Wines by Rose Collection"
                                className="w-full h-64 md:h-80 object-cover"
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                }}
                            />
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
