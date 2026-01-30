import { Gift, Percent, Truck, Wine, Tag, Sparkles, Star, Heart, Clock, Zap, Award, ShoppingBag } from 'lucide-react';
import { usePage } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';

interface HomepageOffer {
    id: number;
    icon: string;
    main_text: string;
    promo_text: string;
    link: string | null;
    sort_order: number;
    is_active: boolean;
}

const iconMap: Record<string, LucideIcon> = {
    Gift,
    Truck,
    Wine,
    Percent,
    Tag,
    Sparkles,
    Star,
    Heart,
    Clock,
    Zap,
    Award,
    ShoppingBag,
};

export function FeaturesSection() {
    const { homepageOffers } = usePage<{ homepageOffers?: HomepageOffer[] }>().props;

    // If no offers, don't render the section
    if (!homepageOffers || homepageOffers.length === 0) {
        return null;
    }

    const offers = homepageOffers.map((offer) => ({
        id: offer.id,
        icon: iconMap[offer.icon] || Gift,
        mainText: offer.main_text,
        promoText: offer.promo_text,
        link: offer.link,
    }));
    return (
        <section
            className="py-6 md:py-8 lg:py-10"
            style={{
                background: `linear-gradient(180deg, #A42062 0%, #6D182F 100%)`,
            }}
        >
            <div className="container mx-auto px-4">
                <div className="max-w-7xl mx-auto grid grid-cols-1 items-center justify-items-center gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                    {offers.map((offer) => {
                        const Icon = offer.icon;
                        const cardContent = (
                            <>
                                <div className="flex items-center gap-3">
                                    <div className="flex-shrink-0">
                                        <Icon className="h-6 w-6 text-white md:h-7 md:w-7 lg:h-8 lg:w-8" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-sm font-semibold whitespace-nowrap text-white md:text-base">
                                            {offer.mainText}
                                        </span>
                                        <span className="text-xs font-bold text-[#FFD862] md:text-sm">
                                            {offer.promoText}
                                        </span>
                                    </div>
                                </div>
                                <svg
                                    width="28"
                                    height="12"
                                    viewBox="0 0 28 12"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        d="M27.4904 5.31498L27.4895 5.31406L22.4328 0.281803C22.054 -0.0951806 21.4413 -0.0937777 21.0642 0.285093C20.6872 0.663916 20.6886 1.27664 21.0675 1.65367L24.4625 5.03226H0.967742C0.433258 5.03226 0 5.46552 0 6C0 6.53448 0.433258 6.96774 0.967742 6.96774H24.4624L21.0675 10.3463C20.6887 10.7234 20.6872 11.3361 21.0643 11.7149C21.4413 12.0938 22.0541 12.0951 22.4329 11.7182L27.4895 6.68594L27.4904 6.68502C27.8694 6.30673 27.8682 5.69202 27.4904 5.31498Z"
                                        fill="white"
                                    />
                                </svg>
                            </>
                        );

                        const cardClasses = "flex w-full justify-between items-center gap-3 px-4 py-3 md:px-5 md:py-4 transition-transform hover:scale-[1.02]";
                        const cardStyles = {
                            borderRadius: '14px',
                            border: '1.5px solid rgba(255, 255, 255, 0.20)',
                            background: 'rgba(255, 255, 255, 0.10)',
                        };

                        return offer.link ? (
                            <Link
                                key={offer.id}
                                href={offer.link}
                                className={cardClasses}
                                style={cardStyles}
                            >
                                {cardContent}
                            </Link>
                        ) : (
                            <div
                                key={offer.id}
                                className={cardClasses}
                                style={cardStyles}
                            >
                                {cardContent}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
