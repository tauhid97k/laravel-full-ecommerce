import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { usePage } from '@inertiajs/react';
import type { CmsData } from '@/types/cms';

export function OurStorySection() {
    const { cms } = usePage<{ cms?: CmsData }>().props;
    const section = cms?.sections?.our_story;

    const settings = section?.settings as { year_founded?: string; images?: string[] } | undefined;

    const title = section?.title || 'Our Story';
    const subtitle = section?.subtitle || 'About California Wines By Rose';
    const content = (section?.content as string) || '';
    const yearFounded = settings?.year_founded || '1985';
    // Use public images if CMS images don't exist or are from storage
    const cmsImages = settings?.images;
    const defaultImages = ['/images/story-1.png', '/images/story-2.png', '/images/story-3.png'];
    const images = (cmsImages && Array.isArray(cmsImages) && cmsImages.length > 0 && !cmsImages[0]?.includes('/storage/'))
        ? cmsImages
        : defaultImages;
    const ctaButton = section?.cta_buttons?.[0] || { label: 'Read More', url: '/about' };

    // Parse HTML content to paragraphs
    const paragraphs = content ? content.split('</p>').filter((p: string) => p.trim()).map((p: string) => p.replace(/<\/?p>/g, '').trim()) : [
        'California Wines by Rose was conceived out of a love for North American wines, focusing on Kenya. We have built strong partnerships with winemakers in California, Washington, and Oregon to bring you the finest selection of wines.',
        'Founded by Rose Mugoika, our mission is to make premium wines accessible to wine enthusiasts across Kenya. We curate each bottle with care, ensuring that every wine in our collection meets our high standards for quality and taste.',
        'From our wine lounge to your doorstep, we\'re committed to providing an exceptional wine experience that celebrates the art of winemaking and the joy of sharing great wine with friends and family.'
    ];
    return (
        <section className="py-8 md:py-12 lg:py-16 xl:py-24">
            <div className="container mx-auto rounded-lg bg-white px-4 py-8 md:p-8 lg:p-12">
                <div className="grid grid-cols-1 items-start gap-6 md:gap-8 lg:grid-cols-2 lg:gap-12 mb-8 md:mb-12">
                    {/* Left Side - Images */}
                    <div className="relative">
                        <div>
                            <h2 className="mb-2 text-2xl font-bold text-gray-900 md:text-3xl lg:text-4xl xl:text-5xl">
                                {title}
                            </h2>
                            <h3 className="mb-4 md:mb-6 text-xl font-bold text-gray-900 md:text-2xl lg:text-3xl">
                                {subtitle}
                            </h3>
                        </div>
                        {/* Year Overlay */}
                        <div className="pointer-events-none absolute top-10 md:top-16 lg:top-20 left-0 z-10">
                            <span className="text-[80px] leading-none font-bold text-gray-200/30 md:text-[120px] lg:text-[180px]">
                                {yearFounded}
                            </span>
                        </div>
                    </div>

                    {/* Right Side - Content */}
                    <div className="space-y-4 md:space-y-6">

                        <div className="space-y-4 leading-relaxed text-gray-700">
                            {paragraphs.map((paragraph: string, index: number) => (
                                <p key={index}>{paragraph}</p>
                            ))}
                        </div>

                        <Button asChild className="bg-[#6D182F] px-6 py-4 md:py-6 text-base md:text-lg font-semibold text-white hover:bg-[#5a1426] w-full sm:w-auto">
                            <a href={ctaButton.url}>
                                {ctaButton.label || 'Read More'}
                                <ChevronRight className="ml-2 h-5 w-5" />
                            </a>
                        </Button>
                    </div>
                </div>
                {/* Images Grid */}
                <div className="relative z-20 grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
                    {images.map((image: string, index: number) => (
                        <div key={index}>
                            <img
                                src={image}
                                alt={`Our Story Image ${index + 1}`}
                                className="h-[300px] sm:h-[350px] md:h-[450px] lg:h-[550px] w-full rounded-lg object-cover"
                            />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
