import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { type Product } from '@/types/models';
import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';

interface ExploreWinesSectionProps {
    products: Product[];
}

type FilterType = 'all' | 'by-region' | 'reds' | 'whites' | 'rose' | 'sweet' | 'sparkling';

export function ExploreWinesSection({ products }: ExploreWinesSectionProps) {
    const [activeFilter, setActiveFilter] = useState<FilterType>('all');
    const swiperRef = useRef<SwiperType | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Filter products based on active filter
    const filteredProducts = products.filter((product) => {
        if (activeFilter === 'all') return true;

        const categoryNames = product.categories?.map(cat => cat.name.toLowerCase()) || [];
        const productName = product.name.toLowerCase();

        switch (activeFilter) {
            case 'reds':
                return categoryNames.some(name => name.includes('red')) || productName.includes('red');
            case 'whites':
                return categoryNames.some(name => name.includes('white')) || productName.includes('white');
            case 'rose':
                return categoryNames.some(name => name.includes('rosé') || name.includes('rose')) ||
                       productName.includes('rosé') || productName.includes('rose');
            case 'sweet':
                return categoryNames.some(name => name.includes('sweet')) || productName.includes('sweet');
            case 'sparkling':
                return categoryNames.some(name => name.includes('sparkling')) || productName.includes('sparkling');
            case 'by-region':
                return true;
            default:
                return true;
        }
    });

    // Update Swiper when filter or products change
    useEffect(() => {
        if (swiperRef.current && containerRef.current) {
            const timer = setTimeout(() => {
                if (swiperRef.current) {
                    swiperRef.current.slideTo(0, 0);
                    swiperRef.current.update();
                    swiperRef.current.updateSlides();
                    swiperRef.current.updateSize();
                }
            }, 200);
            return () => clearTimeout(timer);
        }
    }, [activeFilter, filteredProducts.length]);

    // Handle window resize
    useEffect(() => {
        const handleResize = () => {
            if (swiperRef.current) {
                setTimeout(() => {
                    swiperRef.current?.update();
                    swiperRef.current?.updateSize();
                }, 100);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const filters: Array<{ key: FilterType; label: string }> = [
        { key: 'all', label: 'All Wines' },
        { key: 'by-region', label: 'By Region' },
        { key: 'reds', label: 'Reds' },
        { key: 'whites', label: 'Whites' },
        { key: 'rose', label: 'Rosé' },
        { key: 'sweet', label: 'Sweet' },
        { key: 'sparkling', label: 'Sparkling' },
    ];

    if (!products || products.length === 0) {
        return null;
    }

    return (
        <section className="pb-12 lg:pb-16">
            <div className="container mx-auto px-4">
                {/* Section Header */}
                <div className="text-center mb-8 lg:mb-12">
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
                        Explore Our Premium Wines
                    </h2>

                    {/* Category Navigation Tabs */}
                    <div className="flex flex-wrap justify-center gap-3 md:gap-4 mb-8">
                        {filters.map((filter) => (
                            <button
                                key={filter.key}
                                onClick={() => setActiveFilter(filter.key)}
                                className={`px-4 py-2 text-sm md:text-base font-semibold transition-colors whitespace-nowrap rounded-md ${
                                    activeFilter === filter.key
                                        ? 'bg-[#6D182F] text-white'
                                        : 'text-gray-700 hover:text-[#6D182F] hover:bg-gray-100'
                                }`}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Swiper Carousel Container */}
                {filteredProducts.length > 0 ? (
                    <div ref={containerRef} className="relative mb-8 w-full">
                        <Swiper
                            key={`swiper-${activeFilter}-${filteredProducts.length}`}
                            onSwiper={(swiper) => {
                                swiperRef.current = swiper;
                                // Force initial update
                                setTimeout(() => {
                                    swiper.update();
                                    swiper.updateSize();
                                }, 100);
                            }}
                            modules={[Navigation]}
                            spaceBetween={24}
                            slidesPerView={1}
                            breakpoints={{
                                640: {
                                    slidesPerView: 2,
                                    spaceBetween: 24,
                                },
                                1024: {
                                    slidesPerView: 3,
                                    spaceBetween: 24,
                                },
                                1280: {
                                    slidesPerView: 4,
                                    spaceBetween: 24,
                                },
                            }}
                            className="explore-wines-swiper"
                            updateOnWindowResize={true}
                            observer={true}
                            observeParents={true}
                            watchSlidesProgress={true}
                            loop={false}
                            width={null}
                        >
                            {filteredProducts.map((product) => (
                                <SwiperSlide key={product.id}>
                                    <ProductCard product={product} />
                                </SwiperSlide>
                            ))}
                        </Swiper>

                        {/* Custom Navigation Buttons */}
                        {filteredProducts.length > 1 && (
                            <>
                                <button
                                    onClick={() => swiperRef.current?.slidePrev()}
                                    className="swiper-button-prev-explore absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 -translate-x-6 hidden lg:flex items-center justify-center cursor-pointer transition-all hover:scale-110"
                                    aria-label="Previous"
                                    type="button"
                                >
                                    <svg
                                        className="h-6 w-6 text-gray-400"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M15 19l-7-7 7-7"
                                        />
                                    </svg>
                                </button>
                                <button
                                    onClick={() => swiperRef.current?.slideNext()}
                                    className="swiper-button-next-explore absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 translate-x-6 hidden lg:flex items-center justify-center cursor-pointer transition-all hover:scale-110"
                                    aria-label="Next"
                                    type="button"
                                >
                                    <svg
                                        className="h-6 w-6 text-[#6D182F]"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M9 5l7 7-7 7"
                                        />
                                    </svg>
                                </button>
                            </>
                        )}
                    </div>
                ) : (
                    <div className="w-full text-center py-12 mb-8">
                        <p className="text-gray-600 text-lg">No wines found for this category.</p>
                    </div>
                )}

                {/* View All Wines Button */}
                <div className="text-center">
                    <Button
                        asChild
                        className="bg-[#6D182F] hover:bg-[#5a1426] text-white px-8 py-6 text-lg font-semibold rounded-md"
                    >
                        <Link href="/products">View All Wines</Link>
                    </Button>
                </div>
            </div>
        </section>
    );
}
