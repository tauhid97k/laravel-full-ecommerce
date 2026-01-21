import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import { Armchair, Beer, Wine } from 'lucide-react';

export function HeroSection() {
    return (
        <section className="bg-gradient-to-b from-[#A42062] to-[#6D182F] py-8 md:py-10 lg:py-12">
            <div className="container mx-auto px-4">
                <div className="flex flex-col-reverse items-center gap-8 md:gap-10 lg:gap-12 lg:flex-row">
                    {/* Left Section */}
                    <div className="space-y-6 md:space-y-8">
                        {/* Main Heading */}
                        <div className="space-y-2">
                            <h1 className="text-2xl leading-tight font-bold text-white sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl">
                                Discover Sophisticated{' '}
                                <span className="text-[#FFD862]">
                                    Wines of California &amp; Washington
                                </span>{' '}
                                In Kenya
                            </h1>
                        </div>

                        {/* Description */}
                        <p className="max-w-2xl text-base leading-relaxed text-white md:text-lg lg:text-xl">
                            Premium wine collection, exclusive wine tastings,
                            personalised events and doorstep delivery across
                            Kenya. Reward yourself with our sophisticated wines.
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex max-w-2xl flex-col sm:flex-row flex-wrap gap-3 md:gap-4">
                            <Button
                                asChild
                                className="h-12 md:h-14 justify-center sm:justify-start rounded-full border-2 border-[#A42062] text-base md:text-lg font-semibold text-white w-full sm:w-auto"
                                style={{
                                    background:
                                        'radial-gradient(369.44% 97.79% at 52.21% 50%, rgba(109, 24, 47, 0.00) 0%, #6D182F 100%)',
                                }}
                            >
                                <Link href="#" className="flex items-center">
                                    <Wine className="mr-2 md:mr-3 h-5 w-5 md:h-6 md:w-6" />
                                    <span className="truncate">Shop Wines →</span>
                                </Link>
                            </Button>
                            <Button
                                asChild
                                className="h-12 md:h-14 justify-center sm:justify-start rounded-full border-2 border-[#A42062] text-base md:text-lg font-semibold text-white w-full sm:w-auto"
                                style={{
                                    background:
                                        'radial-gradient(369.44% 97.79% at 52.21% 50%, rgba(109, 24, 47, 0.00) 0%, #6D182F 100%)',
                                }}
                            >
                                <Link href="#" className="flex items-center">
                                    <Beer className="mr-2 md:mr-3 h-5 w-5 md:h-6 md:w-6" />
                                    <span className="truncate">Shop Spirits & Beers →</span>
                                </Link>
                            </Button>
                            <Button
                                asChild
                                className="h-12 md:h-14 justify-center sm:justify-start rounded-full border-2 border-[#FFD89B] text-base md:text-lg font-semibold text-primary w-full sm:w-auto"
                                style={{
                                    background:
                                        'radial-gradient(326.88% 86.53% at 45.81% 50%, #FFD862 0%, #CA943E 100%)',
                                }}
                            >
                                <Link href="#" className="flex items-center">
                                    <Armchair className="mr-2 md:mr-3 h-5 w-5 md:h-6 md:w-6" />
                                    <span className="truncate">Book Wine Lounge →</span>
                                </Link>
                            </Button>
                        </div>
                    </div>

                    {/* Right Section - Wine Bottles */}
                    <div className="relative flex h-auto w-full grow items-end justify-center lg:max-w-[523px] lg:justify-end">
                        <img
                            src="/images/hero-wine.png"
                            alt="Hero Section"
                            className="h-full w-full max-w-md lg:max-w-full object-cover"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
