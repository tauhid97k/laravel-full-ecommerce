import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';

export function OurStorySection() {
    return (
        <section className="py-16 md:py-24 bg-white">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                    {/* Left Side - Images */}
                    <div className="relative">
                        {/* Year Overlay */}
                        <div className="absolute top-0 left-0 z-10 pointer-events-none">
                            <span className="text-[120px] md:text-[180px] font-bold text-gray-200/30 leading-none">
                                1985
                            </span>
                        </div>

                        {/* Images Grid */}
                        <div className="grid grid-cols-2 gap-4 relative z-20">
                            {/* Image 1 - Rose Founder */}
                            <div className="relative">
                                <img
                                    src="/images/rose-founder.jpg"
                                    alt="Rose Founder"
                                    className="w-full h-[300px] md:h-[400px] object-cover rounded-lg"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=400&h=400&fit=crop';
                                    }}
                                />
                                <div className="absolute bottom-0 left-0 right-0 bg-[#6D182F]/90 text-white p-3 rounded-b-lg">
                                    <p className="text-sm font-semibold">Rose</p>
                                    <p className="text-xs">Founder & Owner - California Wines</p>
                                </div>
                            </div>

                            {/* Image 2 - Wine Shop Interior */}
                            <div>
                                <img
                                    src="/images/wine-shop-interior.jpg"
                                    alt="Wine Shop Interior"
                                    className="w-full h-[300px] md:h-[400px] object-cover rounded-lg"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&h=400&fit=crop';
                                    }}
                                />
                            </div>

                            {/* Image 3 - Rose in Shop */}
                            <div className="col-span-2">
                                <img
                                    src="/images/rose-in-shop.jpg"
                                    alt="Rose in Wine Shop"
                                    className="w-full h-[250px] md:h-[300px] object-cover rounded-lg"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&h=300&fit=crop';
                                    }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Right Side - Content */}
                    <div className="space-y-6">
                        <div>
                            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
                                Our Story
                            </h2>
                            <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
                                About California Wines By Rose
                            </h3>
                        </div>

                        <div className="space-y-4 text-gray-700 leading-relaxed">
                            <p>
                                California Wines by Rose was conceived out of a love for North American wines, 
                                focusing on Kenya. We have built strong partnerships with winemakers in California, 
                                Washington, and Oregon to bring you the finest selection of wines.
                            </p>
                            <p>
                                Founded by Rose Mugoika, our mission is to make premium wines accessible to 
                                wine enthusiasts across Kenya. We curate each bottle with care, ensuring that 
                                every wine in our collection meets our high standards for quality and taste.
                            </p>
                            <p>
                                From our wine lounge to your doorstep, we're committed to providing an 
                                exceptional wine experience that celebrates the art of winemaking and the 
                                joy of sharing great wine with friends and family.
                            </p>
                        </div>

                        <Button
                            className="bg-[#6D182F] hover:bg-[#5a1426] text-white px-6 py-6 text-lg font-semibold"
                        >
                            Read More
                            <ChevronRight className="ml-2 h-5 w-5" />
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
}

