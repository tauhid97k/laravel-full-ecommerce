import { Gift, Percent, ShoppingBag, Sparkles } from 'lucide-react';

interface OrderOffer {
    id: number;
    order_number: number;
    discount_percentage: string;
    title: string | null;
    description: string | null;
    color: string | null;
}

interface OffersSectionProps {
    offers: OrderOffer[];
}

const getOrdinal = (n: number) => {
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const getIcon = (orderNumber: number) => {
    switch (orderNumber) {
        case 1:
            return <Gift className="h-6 w-6" />;
        case 2:
            return <ShoppingBag className="h-6 w-6" />;
        case 3:
            return <Sparkles className="h-6 w-6" />;
        default:
            return <Percent className="h-6 w-6" />;
    }
};

const getGradient = (color: string | null, index: number) => {
    const gradients = [
        'from-rose-500 to-pink-600',
        'from-violet-500 to-purple-600',
        'from-blue-500 to-cyan-600',
        'from-emerald-500 to-teal-600',
        'from-orange-500 to-amber-600',
    ];
    
    if (color) {
        const colorMap: Record<string, string> = {
            'bg-red-500': 'from-rose-500 to-pink-600',
            'bg-blue-500': 'from-blue-500 to-cyan-600',
            'bg-green-500': 'from-emerald-500 to-teal-600',
            'bg-purple-500': 'from-violet-500 to-purple-600',
            'bg-orange-500': 'from-orange-500 to-amber-600',
            'bg-pink-500': 'from-pink-500 to-rose-600',
        };
        return colorMap[color] || gradients[index % gradients.length];
    }
    
    return gradients[index % gradients.length];
};

export function OffersSection({ offers }: OffersSectionProps) {
    if (!offers || offers.length === 0) {
        return null;
    }

    return (
        <section className="py-8 md:py-12 bg-gradient-to-b from-gray-50 to-white">
            <div className="container mx-auto px-4">
                <div className="text-center mb-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                        Exclusive Offers For You
                    </h2>
                    <p className="text-gray-600">
                        Save more with every order you place
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                    {offers.map((offer, index) => (
                        <div
                            key={offer.id}
                            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${getGradient(offer.color, index)} p-6 text-white shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl`}
                        >
                            {/* Background Pattern */}
                            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
                            <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-20 h-20 bg-white/10 rounded-full blur-xl" />
                            
                            {/* Content */}
                            <div className="relative z-10">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                                        {getIcon(offer.order_number)}
                                    </div>
                                    <span className="text-xs font-medium bg-white/20 px-2 py-1 rounded-full backdrop-blur-sm">
                                        {getOrdinal(offer.order_number)} Order
                                    </span>
                                </div>

                                <h3 className="text-lg font-semibold mb-1">
                                    {offer.title || `${getOrdinal(offer.order_number)} Order Discount`}
                                </h3>

                                <div className="text-4xl font-bold mb-2">
                                    {offer.discount_percentage}%
                                    <span className="text-lg font-medium ml-1">OFF</span>
                                </div>

                                {offer.description && (
                                    <p className="text-sm text-white/80">
                                        {offer.description}
                                    </p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                <p className="text-center text-sm text-gray-500 mt-6">
                    * Discounts are automatically applied at checkout based on your order history
                </p>
            </div>
        </section>
    );
}
