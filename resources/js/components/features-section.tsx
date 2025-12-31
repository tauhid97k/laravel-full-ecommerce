import { Gift, Truck, Wine, Percent, ChevronRight } from 'lucide-react';

const offers = [
    {
        icon: Gift,
        mainText: 'Buy 1 Get 2nd',
        promoText: '50% Off',
    },
    {
        icon: Truck,
        mainText: 'Free Delivery',
        promoText: 'Orders 5000+',
    },
    {
        icon: Wine,
        mainText: 'Unwind With Wine',
        promoText: 'Fridays Ksh 550/Glass',
    },
    {
        icon: Percent,
        mainText: 'Get 5% OFF',
        promoText: 'Your First Order',
    },
];

export function FeaturesSection() {
    return (
        <section className="py-8 lg:py-10" style={{background: `linear-gradient(180deg, #A42062 0%, #6D182F 100%)`}}>
            <div className="container mx-auto px-4">
                <div className="flex flex-wrap items-center justify-center gap-2 lg:gap-4">
                    {offers.map((offer, index) => {
                        const Icon = offer.icon;
                        return (
                            <div key={index} className="flex items-center gap-2 lg:gap-4">
                                {/* Offer Box */}
                                <div
                                    className="px-4 py-3 lg:px-6 lg:py-4 flex items-center gap-3 lg:gap-4 min-w-[200px] lg:min-w-[240px]"
                                    style={{
                                        borderRadius: '14px',
                                        border: '1.5px solid rgba(255, 255, 255, 0.20)',
                                        background: 'rgba(255, 255, 255, 0.10)',
                                    }}
                                >
                                    {/* Icon */}
                                    <div className="flex-shrink-0">
                                        <Icon className="w-6 h-6 lg:w-8 lg:h-8 text-white" />
                                    </div>

                                    {/* Text Content */}
                                    <div className="flex flex-col">
                                        <span className="text-white text-sm lg:text-base font-semibold whitespace-nowrap">
                                            {offer.mainText}
                                        </span>
                                        <span className="text-[#FFA500] text-xs lg:text-sm font-bold">
                                            {offer.promoText}
                                        </span>
                                    </div>
                                </div>

                                {/* Arrow Separator (not after last item) */}
                                {index < offers.length - 1 && (
                                    <div className="flex-shrink-0">
                                        <div
                                            className="p-2 lg:p-3"
                                            style={{
                                                borderRadius: '14px',
                                                border: '1.5px solid rgba(255, 255, 255, 0.20)',
                                                background: 'rgba(255, 255, 255, 0.10)',
                                            }}
                                        >
                                            <ChevronRight className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
