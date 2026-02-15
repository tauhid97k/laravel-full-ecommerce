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
    const bgImage = (cmsImage && !cmsImage.includes('/storage/')) ? cmsImage : '/images/hero-bg.png';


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
        <section className="py-8 md:py-10 lg:py-12" style={{backgroundImage: `url(${bgImage})`}}>
            <div className="container mx-auto px-4">
                <div className="flex flex-col-reverse items-center gap-8 md:gap-10 lg:gap-12 lg:flex-row">
                    {/* Left Section */}
                    <div className="space-y-6 md:space-y-8">
                        {/* Main Heading */}
                        <div className="space-y-2">
                            <h1 className="text-2xl leading-tight font-bold text-white sm:text-3xl md:text-4xl lg:text-5xl xl:text-7xl">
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

                                return isGolden ? (
                                    <div key={index} className="relative w-full sm:w-auto">
                                        {/* Glow effect */}
                                        <span
                                            className="absolute inset-0 rounded-[30px]"
                                            style={{
                                                background: '#FFD862',
                                                filter: 'blur(5px)',
                                            }}
                                        />
                                        <Button
                                            asChild
                                            className="relative h-12 md:h-14 px-6 justify-center sm:justify-start rounded-[30px] border border-[#FFD862] text-base md:text-lg font-semibold text-primary w-full sm:w-auto"
                                            style={{
                                                background: '#FFD862',
                                            }}
                                        >
                                            <Link href={button.url} className="flex items-center">
                                                <IconComponent className="h-5 w-5 md:h-6 md:w-6" />
                                                <span className="truncate">{button.label} →</span>
                                            </Link>
                                        </Button>
                                    </div>
                                ) : (
                                    <div key={index} className="relative w-full sm:w-auto">
                                        {/* Glow effect */}
                                        <span
                                            className="absolute inset-0 rounded-[30px]"
                                            style={{
                                                background: '#9F2348',
                                                filter: 'blur(10px)',
                                            }}
                                        />
                                        <Button
                                            asChild
                                            className="relative h-12 md:h-14 px-6 justify-center sm:justify-start rounded-[30px] border-2 border-[#A42062] text-base md:text-lg font-semibold text-white w-full sm:w-auto"
                                            style={{
                                                background: '#9F2348',
                                            }}
                                        >
                                            <Link href={button.url} className="flex items-center">
                                                <IconComponent className="h-5 w-5 md:h-6 md:w-6" />
                                                <span className="truncate">{button.label} →</span>
                                            </Link>
                                        </Button>
                                    </div>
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
