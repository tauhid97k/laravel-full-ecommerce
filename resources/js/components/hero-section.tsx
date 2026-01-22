import { Button } from '@/components/ui/button';
import { Link, usePage } from '@inertiajs/react';
import { Armchair, Beer, Wine } from 'lucide-react';
import type { CmsData, CmsButton } from '@/types/cms';

export function HeroSection() {
    const { cms } = usePage<{ cms?: CmsData }>().props;
    const section = cms?.sections?.hero;

    // Fallback to hardcoded content if CMS data not available
    const title = section?.title || 'Discover Sophisticated Wines of California & Washington In Kenya';
    const description = section?.description || 'Premium wine collection, exclusive wine tastings, personalised events and doorstep delivery across Kenya. Reward yourself with our sophisticated wines.';
    // Use public image if CMS image doesn't exist or is from storage
    const cmsImage = section?.image;
    const image = (cmsImage && !cmsImage.includes('/storage/')) ? cmsImage : '/images/hero-wine.png';

    // Ensure buttons is always an array
    const defaultButtons = [
        { label: 'Shop Wines', url: '/shop', icon: 'Wine' },
        { label: 'Shop Spirits & Beers', url: '/shop', icon: 'Beer' },
        { label: 'Book Wine Lounge', url: '/wine-lounge', icon: 'Armchair' }
    ];
    const buttons = Array.isArray(section?.cta_buttons) ? section.cta_buttons : defaultButtons;

    // Parse title to highlight specific words
    const renderTitle = () => {
        const parts = title.split(/(Wines of California & Washington|California & Washington)/i);
        return parts.map((part: string, index: number) => {
            if (part.match(/Wines of California & Washington|California & Washington/i)) {
                return <span key={index} className="text-[#FFD862]">{part}</span>;
            }
            return part;
        });
    };

    return (
        <section className="bg-gradient-to-b from-[#A42062] to-[#6D182F] py-8 md:py-10 lg:py-12">
            <div className="container mx-auto px-4">
                <div className="flex flex-col-reverse items-center gap-8 md:gap-10 lg:gap-12 lg:flex-row">
                    {/* Left Section */}
                    <div className="space-y-6 md:space-y-8">
                        {/* Main Heading */}
                        <div className="space-y-2">
                            <h1 className="text-2xl leading-tight font-bold text-white sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl">
                                {renderTitle()}
                            </h1>
                        </div>

                        {/* Description */}
                        <p className="max-w-2xl text-base leading-relaxed text-white md:text-lg lg:text-xl">
                            {description}
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex max-w-2xl flex-col sm:flex-row flex-wrap gap-3 md:gap-4">
                            {buttons.map((button: CmsButton, index: number) => {
                                const IconComponent = button.icon === 'Wine' ? Wine : button.icon === 'Beer' ? Beer : Armchair;
                                const isGolden = button.icon === 'Armchair';

                                return (
                                    <Button
                                        key={index}
                                        asChild
                                        className={`h-12 md:h-14 justify-center sm:justify-start rounded-full border-2 ${isGolden ? 'border-[#FFD89B]' : 'border-[#A42062]'} text-base md:text-lg font-semibold ${isGolden ? 'text-primary' : 'text-white'} w-full sm:w-auto`}
                                        style={{
                                            background: isGolden
                                                ? 'radial-gradient(326.88% 86.53% at 45.81% 50%, #FFD862 0%, #CA943E 100%)'
                                                : 'radial-gradient(369.44% 97.79% at 52.21% 50%, rgba(109, 24, 47, 0.00) 0%, #6D182F 100%)',
                                        }}
                                    >
                                        <Link href={button.url} className="flex items-center">
                                            <IconComponent className="mr-2 md:mr-3 h-5 w-5 md:h-6 md:w-6" />
                                            <span className="truncate">{button.label} →</span>
                                        </Link>
                                    </Button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right Section - Wine Bottles */}
                    <div className="relative flex h-auto w-full grow items-end justify-center lg:max-w-[523px] lg:justify-end">
                        <img
                            src={image}
                            alt="Hero Section"
                            className="h-full w-full max-w-md lg:max-w-full object-cover"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
