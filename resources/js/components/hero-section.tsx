import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import {
    Wine,
    Beer,
    Armchair,
} from 'lucide-react';

export function HeroSection() {
    return (
        <section className="bg-gradient-to-b from-[#A42062] to-[#6D182F] py-16 lg:py-24">
            <div className="container mx-auto px-4">
                <div className="flex flex-col-reverse lg:flex-row gap-12 items-center">
                    {/* Left Section */}
                    <div className="space-y-8">
                        {/* Main Heading */}
                        <div className="space-y-2">
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                                <span className="text-white">Discover Sophisticated</span>
                                <br />
                                <span className="text-yellow-400">
                                    Wines of California & Washington In Kenya
                                </span>
                            </h1>
                        </div>

                        {/* Description */}
                        <p className="text-white text-lg md:text-xl leading-relaxed max-w-2xl">
                            Premium wine collection, exclusive wine tastings, personalised events
                            and doorstep delivery across Kenya. Reward yourself with our
                            sophisticated wines.
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex flex-wrap max-w-2xl gap-4">
                            <Button
                                asChild
                                className="border-2 border-[#A42062] rounded-full text-white h-14 text-lg font-semibold justify-start"
                                style={{background: 'radial-gradient(369.44% 97.79% at 52.21% 50%, rgba(109, 24, 47, 0.00) 0%, #6D182F 100%)'}}
                            >
                                <Link href="#">
                                    <Wine className="w-6 h-6 mr-3" />
                                    Shop Wines →
                                </Link>
                            </Button>
                            <Button
                                asChild
                                className="border-2 border-[#A42062] rounded-full text-white h-14 text-lg font-semibold justify-start"
                                style={{background: 'radial-gradient(369.44% 97.79% at 52.21% 50%, rgba(109, 24, 47, 0.00) 0%, #6D182F 100%)'}}
                            >
                                <Link href="#">
                                    <Beer className="w-6 h-6 mr-3" />
                                    Shop Spirits & Beers →
                                </Link>
                            </Button>
                            <Button
                                asChild
                                className="border-2 border-[#FFD89B] rounded-full text-primary h-14 text-lg font-semibold justify-start"
                                style={{background: 'radial-gradient(326.88% 86.53% at 45.81% 50%, #FFD89B 0%, #CA943E 100%)'}}
                            >
                                <Link href="#">
                                    <Armchair className="w-6 h-6 mr-3" />
                                    Book Wine Lounge Experience →
                                </Link>
                            </Button>
                        </div>
                    </div>

                    {/* Right Section - Wine Bottles */}
                    <div className="relative grow w-full flex items-end justify-center lg:justify-end lg:max-w-[523px] h-auto">
                        <img src="/images/hero-wine.png" alt="Hero Section" className="w-full h-full object-cover" />
                    </div>
                </div>
            </div>
        </section>
    );
}

