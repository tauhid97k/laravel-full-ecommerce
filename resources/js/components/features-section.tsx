import { Gift, Truck, Wine, Percent } from 'lucide-react';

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
        <section className="py-6 md:py-8 lg:py-10" style={{background: `linear-gradient(180deg, #A42062 0%, #6D182F 100%)`}}>
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-center justify-items-center gap-3 md:gap-4">
                    {offers.map((offer, index) => {
                        const Icon = offer.icon;
                        return (
                            <div
                                key={index}
                                className="px-4 py-3 md:px-5 md:py-4 flex items-center gap-3 w-full sm:w-auto"
                                style={{
                                    borderRadius: '14px',
                                    border: '1.5px solid rgba(255, 255, 255, 0.20)',
                                    background: 'rgba(255, 255, 255, 0.10)',
                                }}
                            >
                                {/* Icon */}
                                <div className="flex-shrink-0">
                                    <Icon className="w-6 h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 text-white" />
                                </div>

                                {/* Text Content */}
                                <div className="flex flex-col">
                                    <span className="text-white text-sm md:text-base font-semibold whitespace-nowrap">
                                        {offer.mainText}
                                    </span>
                                    <span className="text-[#FFA500] text-xs md:text-sm font-bold">
                                        {offer.promoText}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
