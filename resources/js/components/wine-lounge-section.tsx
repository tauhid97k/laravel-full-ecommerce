import { Button } from '@/components/ui/button';
import { Wine, Package, Heart, MapPin } from 'lucide-react';
import { Link, usePage } from '@inertiajs/react';
import type { CmsData } from '@/types/cms';
import type { LucideIcon } from 'lucide-react';

interface FeatureData {
    icon: string;
    title: string;
    description: string;
}

const iconMap: Record<string, LucideIcon> = {
    Wine,
    Package,
    Heart,
    MapPin,
};

export function WineLoungeSection() {
    const { cms } = usePage<{ cms?: CmsData }>().props;
    const section = cms?.sections?.wine_lounge;

    const content = section?.content as { heading?: string; features?: FeatureData[] } | undefined;

    const title = section?.title || 'Wine Lounge Experience';
    const subtitle = section?.subtitle || 'Reserve your table for an unforgettable wine tasting experience';
    const heading = content?.heading || 'Experience the Essence of Wine Culture';
    const description = section?.description || 'Step into our exclusive Wine Lounge—where sophistication meets flavor. Enjoy curated tastings, intimate gatherings, and a journey through California\'s finest wines right here in Kenya.';
    const cmsImage = section?.image;
    const image = cmsImage || '/images/wine-lounge.png';
    const backgroundImage = section?.background_image || null;
    const ctaButton = { label: 'Book a Table Now!', url: '/wine-lounge' };

    const defaultFeatures: FeatureData[] = [
        { icon: 'Wine', title: 'Expert Sommeliers', description: 'Guided tastings from certified wine experts.' },
        { icon: 'Package', title: 'Premium Selection', description: 'Handpicked California wines and gourmet pairings.' },
        { icon: 'Heart', title: 'Intimate Ambience', description: 'Cozy, refined, and perfect for small gatherings.' },
        { icon: 'MapPin', title: 'Prime Location', description: 'Easily accessible in the heart of Nairobi.' },
    ];

    const featuresData = content?.features || defaultFeatures;
    const features = featuresData.map((feature: FeatureData) => ({
        icon: iconMap[feature.icon] || Wine,
        title: feature.title,
        description: feature.description,
    }));

    return (
        <section
            className="py-8 md:py-12 lg:py-16 relative overflow-hidden"
            style={
                backgroundImage
                    ? {
                          backgroundImage: `url(${backgroundImage})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          backgroundRepeat: 'no-repeat',
                      }
                    : undefined
            }
        >
            {/* Decorative Grape Leaf */}
            <div className="absolute top-0 right-0 w-64 h-64 opacity-5 pointer-events-none">
                <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                        d="M100 20 C80 20, 60 30, 50 50 C40 70, 45 90, 60 100 C75 110, 90 105, 100 100 C110 105, 125 110, 140 100 C155 90, 160 70, 150 50 C140 30, 120 20, 100 20 Z"
                        stroke="#6D182F"
                        strokeWidth="2"
                        fill="none"
                    />
                </svg>
            </div>

            <div className="bg-white container mx-auto px-4 py-8 md:p-8 lg:p-12 rounded-lg">
                {/* Section Header */}
                <div className="text-center mb-8 md:mb-12">
                    <h2 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-gray-900 mb-3">
                        {title}
                    </h2>
                    <p className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto">
                        {subtitle}
                    </p>
                </div>

                {/* Two Column Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 lg:gap-12 items-center">
                    {/* Left Column - Image */}
                    <div className="relative h-[300px] md:h-[400px] lg:h-[500px] rounded-lg overflow-hidden shadow-lg">
                        <img
                            src={image}
                            alt="Wine Lounge"
                            className="w-full h-full object-cover"
                        />
                    </div>

                    {/* Right Column - Content */}
                    <div className="space-y-4 md:space-y-6">
                        {/* Heading */}
                        <h3 className="text-xl md:text-2xl lg:text-3xl xl:text-4xl font-bold text-gray-900">
                            {heading}
                        </h3>

                        {/* Description */}
                        <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                            {description}
                        </p>

                        {/* Key Features */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 pt-2 md:pt-4">
                            {features.map((feature, index: number) => {
                                const Icon = feature.icon;
                                return (
                                    <div key={index} className="flex items-start gap-4">
                                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[#6D182F]/10 flex items-center justify-center">
                                            <Icon className="h-6 w-6 text-[#6D182F]" />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-gray-900 mb-1">
                                                {feature.title}
                                            </h4>
                                            <p className="text-sm text-gray-600">
                                                {feature.description}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* CTA Button */}
                        <div className="pt-2 md:pt-4">
                            <Button
                                asChild
                                className="bg-[#6D182F] hover:bg-[#5a1426] text-white px-6 md:px-8 py-4 md:py-6 text-base md:text-lg font-semibold rounded-full w-full sm:w-auto"
                            >
                                <Link href={ctaButton.url}>
                                    {ctaButton.label}
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

