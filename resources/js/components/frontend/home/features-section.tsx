import * as LucideIcons from 'lucide-react';
import { Gift } from 'lucide-react';
import { usePage } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';

interface HomepageOffer {
    id: number;
    icon: string;
    main_text: string;
    promo_text: string;
    sort_order: number;
    is_active: boolean;
}

const getIconComponent = (iconName: string): LucideIcon => {
    const icons = LucideIcons as unknown as Record<string, LucideIcon>;
    return icons[iconName] || Gift;
};

export function FeaturesSection() {
    const { homepageOffers } = usePage<{ homepageOffers?: HomepageOffer[] }>().props;

    // If no offers, don't render the section
    if (!homepageOffers || homepageOffers.length === 0) {
        return null;
    }

    return (
        <section
            className="py-6 md:py-8 lg:py-10"
            style={{
                background: `linear-gradient(180deg, #A42062 0%, #6D182F 100%)`,
            }}
        >
            <div className="container mx-auto px-4">
                <div
                    className="grid gap-3 lg:gap-8 items-center justify-items-center grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
                    style={homepageOffers.length < 4 ? {
                        maxWidth: `${homepageOffers.length * 320}px`,
                        margin: '0 auto',
                        gridTemplateColumns: `repeat(${homepageOffers.length}, minmax(0, 1fr))`
                    } : undefined}
                >
                    {homepageOffers.map((offer) => {
                        const Icon = getIconComponent(offer.icon);
                        return (
                            <div
                                key={offer.id}
                                className="flex w-full justify-between items-center gap-3 px-4 py-3 md:px-5 md:py-4 bg-white/10 backdrop-blur-md rounded-xl border-2 border-white/20"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex-shrink-0">
                                        <Icon className="size-6 text-white md:size-8 lg:size-10" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-sm font-semibold whitespace-nowrap text-white md:text-xl">
                                            {offer.main_text}
                                        </span>
                                        <span className="text-sm font-bold text-[#FFD862] md:text-xl">
                                            {offer.promo_text}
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
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
