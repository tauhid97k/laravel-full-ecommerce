import PublicLayout from '@/layouts/public-layout';
import { GiftCardCard } from '@/components/frontend/common/gift-card-card';
import { type GiftCardProduct } from '@/types/models';
import { SEOHead } from '@/components/seo-head';
import { Gift } from 'lucide-react';
import Pagination from '@/components/ui/pagination';

interface SEOData {
    title: string;
    description?: string;
    keywords?: string;
    canonical?: string;
}

interface PriceRange {
    min: number;
    max: number;
    minFormatted: string;
    maxFormatted: string;
}

interface Props {
    giftCardProducts: {
        data: GiftCardProduct[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
        links: Array<{
            url: string | null;
            label: string;
            active: boolean;
        }>;
    };
    priceRange?: PriceRange;
    seo?: SEOData;
}

export default function GiftCardsIndex({ giftCardProducts, priceRange, seo }: Props) {
    return (
        <PublicLayout>
            <SEOHead
                title={seo?.title || 'Gift Cards'}
                description={seo?.description}
                keywords={seo?.keywords}
                canonical={seo?.canonical}
            />

            <div className="container mx-auto px-4 py-8">
                {/* Page Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#6D182F] to-[#A42062] rounded-full mb-4">
                        <Gift className="h-8 w-8 text-white" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                        Gift Cards
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Give the gift of choice! Our gift cards are perfect for any occasion.
                        Let your loved ones choose their favorite wines and spirits.
                    </p>
                </div>

                {/* Gift Cards Grid */}
                {giftCardProducts.data.length > 0 ? (
                    <>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                            {giftCardProducts.data.map((giftCardProduct) => (
                                <GiftCardCard
                                    key={giftCardProduct.id}
                                    giftCardProduct={giftCardProduct}
                                    priceRange={priceRange}
                                />
                            ))}
                        </div>

                        {/* Pagination */}
                        {giftCardProducts.last_page > 1 && (
                            <div className="mt-8">
                                <Pagination
                                    links={giftCardProducts.links}
                                    from={giftCardProducts.from}
                                    to={giftCardProducts.to}
                                    total={giftCardProducts.total}
                                    perPage={giftCardProducts.per_page}
                                    currentPath="/gifting"
                                />
                            </div>
                        )}
                    </>
                ) : (
                    <div className="text-center py-16">
                        <Gift className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                        <h2 className="text-xl font-semibold text-gray-600 mb-2">
                            No Gift Cards Available
                        </h2>
                        <p className="text-gray-500">
                            Please check back later for available gift cards.
                        </p>
                    </div>
                )}

                {/* Information Section */}
                <div className="mt-16 bg-gradient-to-r from-[#6D182F]/5 to-[#A42062]/5 rounded-2xl p-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                        Why Choose Our Gift Cards?
                    </h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="text-center">
                            <div className="w-12 h-12 bg-[#FFD89B] rounded-full flex items-center justify-center mx-auto mb-4">
                                <Gift className="h-6 w-6 text-[#6D182F]" />
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-2">Perfect for Any Occasion</h3>
                            <p className="text-sm text-gray-600">
                                Birthdays, holidays, celebrations - our gift cards fit every special moment.
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="w-12 h-12 bg-[#FFD89B] rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="h-6 w-6 text-[#6D182F]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-2">Multiple Denominations</h3>
                            <p className="text-sm text-gray-600">
                                Choose from various amounts to match your budget and generosity.
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="w-12 h-12 bg-[#FFD89B] rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="h-6 w-6 text-[#6D182F]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-2">Instant Digital Delivery</h3>
                            <p className="text-sm text-gray-600">
                                Send directly to your recipient's email with a personalized message.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
