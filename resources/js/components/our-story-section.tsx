import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';

export function OurStorySection() {
    return (
        <section className="py-8 md:py-12 lg:py-16 xl:py-24">
            <div className="container mx-auto rounded-lg bg-white px-4 py-8 md:p-8 lg:p-12">
                <div className="grid grid-cols-1 items-start gap-6 md:gap-8 lg:grid-cols-2 lg:gap-12 mb-8 md:mb-12">
                    {/* Left Side - Images */}
                    <div className="relative">
                        <div>
                            <h2 className="mb-2 text-2xl font-bold text-gray-900 md:text-3xl lg:text-4xl xl:text-5xl">
                                Our Story
                            </h2>
                            <h3 className="mb-4 md:mb-6 text-xl font-bold text-gray-900 md:text-2xl lg:text-3xl">
                                About California Wines By Rose
                            </h3>
                        </div>
                        {/* Year Overlay */}
                        <div className="pointer-events-none absolute top-10 md:top-16 lg:top-20 left-0 z-10">
                            <span className="text-[80px] leading-none font-bold text-gray-200/30 md:text-[120px] lg:text-[180px]">
                                1985
                            </span>
                        </div>
                    </div>

                    {/* Right Side - Content */}
                    <div className="space-y-4 md:space-y-6">

                        <div className="space-y-4 leading-relaxed text-gray-700">
                            <p>
                                California Wines by Rose was conceived out of a
                                love for North American wines, focusing on
                                Kenya. We have built strong partnerships with
                                winemakers in California, Washington, and Oregon
                                to bring you the finest selection of wines.
                            </p>
                            <p>
                                Founded by Rose Mugoika, our mission is to make
                                premium wines accessible to wine enthusiasts
                                across Kenya. We curate each bottle with care,
                                ensuring that every wine in our collection meets
                                our high standards for quality and taste.
                            </p>
                            <p>
                                From our wine lounge to your doorstep, we're
                                committed to providing an exceptional wine
                                experience that celebrates the art of winemaking
                                and the joy of sharing great wine with friends
                                and family.
                            </p>
                        </div>

                        <Button className="bg-[#6D182F] px-6 py-4 md:py-6 text-base md:text-lg font-semibold text-white hover:bg-[#5a1426] w-full sm:w-auto">
                            Read More
                            <ChevronRight className="ml-2 h-5 w-5" />
                        </Button>
                    </div>
                </div>
                {/* Images Grid */}
                <div className="relative z-20 grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
                    {/* Image 1 - Rose Founder */}
                    <div>
                        <img
                            src="/images/story-1.png"
                            alt="Rose Founder"
                            className="h-[300px] sm:h-[350px] md:h-[450px] lg:h-[550px] w-full rounded-lg object-cover"
                        />
                    </div>

                    {/* Image 2 - Wine Shop Interior */}
                    <div>
                        <img
                            src="/images/story-2.png"
                            alt="Wine Shop Interior"
                            className="h-[300px] sm:h-[350px] md:h-[450px] lg:h-[550px] w-full rounded-lg object-cover"
                        />
                    </div>

                    {/* Image 3 - Rose in Shop */}
                    <div>
                        <img
                            src="/images/story-3.png"
                            alt="Rose in Wine Shop"
                            className="h-[300px] sm:h-[350px] md:h-[450px] lg:h-[550px] w-full rounded-lg object-cover"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
