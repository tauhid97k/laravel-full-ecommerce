import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';

export function OurStorySection() {
    return (
        <section className="py-16 md:py-24">
            <div className="container mx-auto rounded-lg bg-white p-12">
                <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12 mb-12">
                    {/* Left Side - Images */}
                    <div className="relative">
                        <div>
                            <h2 className="mb-2 text-4xl font-bold text-gray-900 md:text-5xl">
                                Our Story
                            </h2>
                            <h3 className="mb-6 text-2xl font-bold text-gray-900 md:text-3xl">
                                About California Wines By Rose
                            </h3>
                        </div>
                        {/* Year Overlay */}
                        <div className="pointer-events-none absolute lg:top-20 left-0 z-10">
                            <span className="text-[120px] leading-none font-bold text-gray-200/30 md:text-[180px]">
                                1985
                            </span>
                        </div>
                    </div>

                    {/* Right Side - Content */}
                    <div className="space-y-6">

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

                        <Button className="bg-[#6D182F] px-6 py-6 text-lg font-semibold text-white hover:bg-[#5a1426]">
                            Read More
                            <ChevronRight className="ml-2 h-5 w-5" />
                        </Button>
                    </div>
                </div>
                {/* Images Grid */}
                <div className="relative z-20 grid grid-cols-3 gap-4">
                    {/* Image 1 - Rose Founder */}
                    <div>
                        <img
                            src="/images/story-1.png"
                            alt="Rose Founder"
                            className="h-[450px] w-full rounded-lg object-cover md:h-[550px]"
                        />
                    </div>

                    {/* Image 2 - Wine Shop Interior */}
                    <div>
                        <img
                            src="/images/story-2.png"
                            alt="Wine Shop Interior"
                            className="h-[450px] w-full rounded-lg object-cover md:h-[550px]"
                        />
                    </div>

                    {/* Image 3 - Rose in Shop */}
                    <div>
                        <img
                            src="/images/story-3.png"
                            alt="Rose in Wine Shop"
                            className="h-[450px] w-full rounded-lg object-cover md:h-[550px]"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
