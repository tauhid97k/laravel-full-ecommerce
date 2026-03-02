import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { type GiftCardProduct } from '@/types/models';
import { Link } from '@inertiajs/react';
import { Gift, Eye } from 'lucide-react';

interface GiftCardCardProps {
    giftCardProduct: GiftCardProduct;
    highlighted?: boolean;
    priceRange?: {
        min: number;
        max: number;
        minFormatted: string;
        maxFormatted: string;
    };
}

export function GiftCardCard({ giftCardProduct, highlighted = false, priceRange }: GiftCardCardProps) {
    return (
        <Card
            className={`relative overflow-hidden bg-white transition-all duration-300 ${
                highlighted
                    ? 'border-2 border-blue-500 shadow-md'
                    : 'border border-gray-200 hover:shadow-md'
            }`}
        >
            {/* Gift Card Image */}
            <div className="relative h-32 lg:h-64 w-full overflow-hidden bg-gray-100 group">
                <Link href={`/gifting/${giftCardProduct.slug}`} className="block h-full">
                    {giftCardProduct.featured_image_url ? (
                        <img
                            src={giftCardProduct.featured_image_url}
                            alt={giftCardProduct.name}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#6D182F] via-[#A42062] to-[#B4BB6B]">
                            <div className="text-center text-white">
                                <Gift className="h-12 w-12 mx-auto mb-2 opacity-80" />
                                <span className="text-lg font-bold">Gift Card</span>
                            </div>
                        </div>
                    )}
                </Link>

                {/* Quick View Button - appears on hover */}
                <Link
                    href={`/gifting/${giftCardProduct.slug}`}
                    className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                >
                    <div className="bg-[#A42062] hover:bg-[#6D182F] text-white px-6 py-3 rounded-full font-semibold flex items-center gap-2 shadow-lg">
                        <Eye className="h-5 w-5" />
                        <span>Choose Amount</span>
                    </div>
                </Link>

                {/* Gift Card Badge */}
                <div className="absolute top-2 left-2 bg-[#FFD89B] text-[#6D182F] px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                    <Gift className="h-3 w-3" />
                    Gift Card
                </div>
            </div>

            {/* Gift Card Details */}
            <div className="p-2 md:p-4 space-y-3">
                {/* Type Label */}
                <div className="flex justify-center items-center">
                    <span className="text-[#B4BB6B] font-medium text-sm">Digital Gift Card</span>
                </div>

                {/* Gift Card Name */}
                <Link href={`/gifting/${giftCardProduct.slug}`}>
                    <h3 className="text-sm md:text-base text-center h-10 md:h-12 line-clamp-2 font-bold text-gray-900 hover:text-[#6D182F] transition-colors">
                        {giftCardProduct.name}
                    </h3>
                </Link>

                {/* Price Range */}
                <div className="flex flex-col items-center gap-1">
                    {priceRange ? (
                        <>
                            <span className="text-xs text-gray-500">Starting from</span>
                            <span className="text-xs md:text-lg font-semibold text-[#A42062]">
                                {priceRange.minFormatted} - {priceRange.maxFormatted}
                            </span>
                        </>
                    ) : (
                        <span className="text-xs md:text-lg font-semibold text-[#A42062]">
                            {giftCardProduct.formatted_amount || giftCardProduct.formatted_price || 'KShs 0.00'}
                        </span>
                    )}
                </div>

                {/* Choose Amount Button */}
                <div className="flex items-center gap-2 md:pt-2">
                    <Link href={`/gifting/${giftCardProduct.slug}`} className="w-full">
                        <Button
                            className="w-full text-sm font-bold rounded-full bg-[#FFD89B] hover:bg-[#CA943E] text-[#6D182F]"
                        >
                            <Gift className="size-3 md:mr-1" />
                            <span className="hidden md:inline-block text-xs md:text-sm">Choose Amount</span>
                            <span className="md:hidden text-xs">Select</span>
                        </Button>
                    </Link>
                </div>
            </div>
        </Card>
    );
}
