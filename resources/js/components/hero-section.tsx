import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import {
    Wine,
    Beer,
    Armchair,
} from 'lucide-react';

export function HeroSection() {
    return (
        <section className="bg-[#6D182F] py-16 lg:py-24">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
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
                        <div className="flex flex-col gap-4">
                            <Button
                                asChild
                                className="bg-[#6D182F] hover:bg-[#6D182F]/90 text-white border-2 border-white h-14 text-lg font-semibold justify-start"
                            >
                                <Link href="#">
                                    <Wine className="w-6 h-6 mr-3" />
                                    Shop Wines →
                                </Link>
                            </Button>
                            <Button
                                asChild
                                className="bg-[#6D182F] hover:bg-[#6D182F]/90 text-white border-2 border-white h-14 text-lg font-semibold justify-start"
                            >
                                <Link href="#">
                                    <Beer className="w-6 h-6 mr-3" />
                                    Shop Spirits & Beers →
                                </Link>
                            </Button>
                            <Button
                                asChild
                                className="bg-yellow-400 hover:bg-yellow-500 text-[#6D182F] border-2 border-yellow-400 h-14 text-lg font-semibold justify-start"
                            >
                                <Link href="#">
                                    <Armchair className="w-6 h-6 mr-3" />
                                    Book Wine Lounge Experience →
                                </Link>
                            </Button>
                        </div>
                    </div>

                    {/* Right Section - Wine Bottles */}
                    <div className="relative flex items-end justify-center lg:justify-end lg:max-w-[523px] h-auto">
                        <img src="/images/hero-wine.png" alt="Hero Section" className="w-full h-full object-cover" />
                    </div>
                </div>
            </div>
        </section>
    );
}

