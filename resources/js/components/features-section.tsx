import {
    Wine,
    Sparkles,
    Calendar,
    Truck,
    Award,
    Heart,
} from 'lucide-react';

const features = [
    {
        icon: Wine,
        title: 'Premium Wine Collection',
        description:
            'Curated selection of the world\'s finest wines from California, Washington, and beyond.',
    },
    {
        icon: Sparkles,
        title: 'Exclusive Wine Tastings',
        description:
            'Experience our sophisticated wine tastings and discover new favorites with expert guidance.',
    },
    {
        icon: Calendar,
        title: 'Personalized Events',
        description:
            'Host unforgettable wine events tailored to your preferences and special occasions.',
    },
    {
        icon: Truck,
        title: 'Doorstep Delivery',
        description:
            'Fast and reliable delivery across Kenya. Free delivery on orders over Ksh 5,000.',
    },
    {
        icon: Award,
        title: 'Expert Curation',
        description:
            'Since 2010, we\'ve been curating exceptional wines with passion and expertise.',
    },
    {
        icon: Heart,
        title: 'Customer Care',
        description:
            'Dedicated support to help you find the perfect wine for every moment and occasion.',
    },
];

export function FeaturesSection() {
    return (
        <section className="bg-white py-16 lg:py-24">
            <div className="container mx-auto px-4">
                {/* Section Header */}
                <div className="text-center mb-12 lg:mb-16">
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#6D182F] mb-4">
                        Why Choose California Wines?
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Experience the finest wines with exceptional service and expertise
                    </p>
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => {
                        const Icon = feature.icon;
                        return (
                            <div
                                key={index}
                                className="group p-6 rounded-lg border-2 border-gray-100 hover:border-[#6D182F] transition-all duration-300 hover:shadow-lg bg-white"
                            >
                                <div className="flex items-start gap-4">
                                    <div className="flex-shrink-0">
                                        <div className="w-14 h-14 rounded-full bg-[#6D182F]/10 flex items-center justify-center group-hover:bg-[#6D182F] transition-colors duration-300">
                                            <Icon className="w-7 h-7 text-[#6D182F] group-hover:text-white transition-colors duration-300" />
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-xl font-bold text-[#6D182F] mb-2">
                                            {feature.title}
                                        </h3>
                                        <p className="text-gray-600 leading-relaxed">
                                            {feature.description}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

