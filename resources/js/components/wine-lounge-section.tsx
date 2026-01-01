import { Button } from '@/components/ui/button';
import { Wine, Package, Heart, MapPin } from 'lucide-react';
import { Link } from '@inertiajs/react';

export function WineLoungeSection() {
    const features = [
        {
            icon: Wine,
            title: 'Expert Sommeliers',
            description: 'Guided tastings from certified wine experts.',
        },
        {
            icon: Package,
            title: 'Premium Selection',
            description: 'Handpicked California wines and gourmet pairings.',
        },
        {
            icon: Heart,
            title: 'Intimate Ambience',
            description: 'Cozy, refined, and perfect for small gatherings.',
        },
        {
            icon: MapPin,
            title: 'Prime Location',
            description: 'Easily accessible in the heart of Nairobi.',
        },
    ];

    return (
        <section className="py-16 lg:py-24 relative overflow-hidden">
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

            <div className="bg-white container mx-auto p-12 rounded-lg">
                {/* Section Header */}
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3">
                        Wine Lounge Experience
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Reserve your table for an unforgettable wine tasting experience
                    </p>
                </div>

                {/* Two Column Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                    {/* Left Column - Image */}
                    <div className="relative h-[400px] lg:h-[500px] rounded-lg overflow-hidden shadow-lg">
                        <img
                            src="/images/wine-lounge.jpg"
                            alt="Wine Lounge"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                // Fallback to a placeholder if image doesn't exist
                                const target = e.target as HTMLImageElement;
                                target.src = 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800&h=600&fit=crop';
                            }}
                        />
                    </div>

                    {/* Right Column - Content */}
                    <div className="space-y-6">
                        {/* Heading */}
                        <h3 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">
                            Experience the Essence of Wine Culture
                        </h3>

                        {/* Description */}
                        <p className="text-lg text-gray-600 leading-relaxed">
                            Step into our exclusive Wine Lounge—where sophistication meets flavor. Enjoy curated tastings, intimate gatherings, and a journey through California's finest wines right here in Kenya.
                        </p>

                        {/* Key Features */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                            {features.map((feature, index) => {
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
                        <div className="pt-4">
                            <Button
                                asChild
                                className="bg-[#6D182F] hover:bg-[#5a1426] text-white px-8 py-6 text-lg font-semibold rounded-md"
                            >
                                <Link href="/wine-lounge">
                                    Book a Table Now!
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

