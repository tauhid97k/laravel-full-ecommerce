import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import { Armchair, Beer, Wine } from 'lucide-react';

export function HeroSection() {
    return (
        <section className="bg-gradient-to-b from-[#A42062] to-[#6D182F] py-6 lg:py-12">
            <div className="container mx-auto px-4">
                <div className="flex flex-col-reverse items-center gap-12 lg:flex-row">
                    {/* Left Section */}
                    <div className="space-y-8">
                        {/* Main Heading */}
                        <div className="space-y-2">
                            <h1 className="text-3xl leading-tight font-bold text-white sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl">
                                Discover Sophisticated{' '}
                                <span className="text-[#FFD862]">
                                    Wines of California &amp; Washington
                                </span>{' '}
                                In Kenya
                            </h1>
                        </div>

                        {/* Description */}
                        <p className="max-w-2xl text-lg leading-relaxed text-white md:text-xl">
                            Premium wine collection, exclusive wine tastings,
                            personalised events and doorstep delivery across
                            Kenya. Reward yourself with our sophisticated wines.
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex max-w-2xl flex-wrap gap-4">
                            <Button
                                asChild
                                className="h-14 justify-start rounded-full border-2 border-[#A42062] text-lg font-semibold text-white"
                                style={{
                                    background:
                                        'radial-gradient(369.44% 97.79% at 52.21% 50%, rgba(109, 24, 47, 0.00) 0%, #6D182F 100%)',
                                }}
                            >
                                <Link href="#">
                                    <Wine className="mr-3 h-6 w-6" />
                                    Shop Wines →
                                </Link>
                            </Button>
                            <Button
                                asChild
                                className="h-14 justify-start rounded-full border-2 border-[#A42062] text-lg font-semibold text-white"
                                style={{
                                    background:
                                        'radial-gradient(369.44% 97.79% at 52.21% 50%, rgba(109, 24, 47, 0.00) 0%, #6D182F 100%)',
                                }}
                            >
                                <Link href="#">
                                    <Beer className="mr-3 h-6 w-6" />
                                    Shop Spirits & Beers →
                                </Link>
                            </Button>
                            <Button
                                asChild
                                className="h-14 justify-start rounded-full border-2 border-[#FFD89B] text-lg font-semibold text-primary"
                                style={{
                                    background:
                                        'radial-gradient(326.88% 86.53% at 45.81% 50%, #FFD862 0%, #CA943E 100%)',
                                }}
                            >
                                <Link href="#">
                                    <Armchair className="mr-3 h-6 w-6" />
                                    Book Wine Lounge Experience →
                                </Link>
                            </Button>
                        </div>
                    </div>

                    {/* Right Section - Wine Bottles */}
                    <div className="relative flex h-auto w-full grow items-end justify-center lg:max-w-[523px] lg:justify-end">
                        <img
                            src="/images/hero-wine.png"
                            alt="Hero Section"
                            className="h-full w-full object-cover"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
