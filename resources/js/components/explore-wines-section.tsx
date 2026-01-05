import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { type Product } from '@/types/models';
import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState, useMemo } from 'react';
import type { Swiper as SwiperType } from 'swiper';

interface ExploreWinesSectionProps {
    products: Product[];
}

type FilterType = 'all' | 'by-region' | 'reds' | 'whites' | 'rose' | 'sweet' | 'sparkling';

export function ExploreWinesSection({ products }: ExploreWinesSectionProps) {
    const [activeFilter, setActiveFilter] = useState<FilterType>('all');
    const swiperRef = useRef<SwiperType | null>(null);
    // Initialize as true if window exists (client-side), false for SSR
    const [isClient, setIsClient] = useState(() => typeof window !== 'undefined');
    const [swiperError, setSwiperError] = useState(false);
    const [swiperReady, setSwiperReady] = useState(false);
    const [swiperModules, setSwiperModules] = useState<{
        Swiper: any;
        SwiperSlide: any;
        Navigation: any;
    } | null>(null);

    useEffect(() => {
        if (!isClient || swiperModules) return;

        // Dynamically import Swiper only on client side - load all together
        Promise.all([
            import('swiper/react'),
            import('swiper/modules')
        ]).then(([reactModule, modulesModule]) => {
            try {
                setSwiperModules({
                    Swiper: reactModule.Swiper,
                    SwiperSlide: reactModule.SwiperSlide,
                    Navigation: modulesModule.Navigation,
                });
                setSwiperReady(true);
            } catch (error) {
                console.error('Failed to initialize Swiper modules:', error);
                setSwiperError(true);
            }
        }).catch((error) => {
            console.error('Failed to load Swiper:', error);
            setSwiperError(true);
        });
    }, [isClient, swiperModules]);

    // Filter products based on active filter - memoized for performance
    const filteredProducts = useMemo(() => {
        if (activeFilter === 'all') return products;

        return products.filter((product) => {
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
    }, [products, activeFilter]);

    // Update Swiper when filter changes
    useEffect(() => {
        if (isClient && swiperRef.current && !swiperError && swiperModules) {
            const timer = setTimeout(() => {
                if (swiperRef.current && swiperRef.current.el) {
                    try {
                        swiperRef.current.slideTo(0, 0);
                        swiperRef.current.update();
                        swiperRef.current.updateSlides();
                        // Only call updateSize if Swiper is fully initialized
                        if (swiperRef.current.width) {
                            swiperRef.current.updateSize();
                        }
                    } catch (error) {
                        console.error('Swiper update error:', error);
                        setSwiperError(true);
                    }
                }
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [activeFilter, filteredProducts.length, isClient, swiperError, swiperModules]);

    // Handle window resize
    useEffect(() => {
        if (!isClient || swiperError) return;

        const handleResize = () => {
            if (swiperRef.current) {
                try {
                    setTimeout(() => {
                        swiperRef.current?.update();
                        swiperRef.current?.updateSize();
                    }, 150);
                } catch (error) {
                    console.error('Swiper resize error:', error);
                    setSwiperError(true);
                }
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [isClient, swiperError]);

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

    const handleFilterClick = (filterKey: FilterType) => {
        setActiveFilter(filterKey);
    };

    // Fallback to grid if Swiper fails or not loaded
    const useGridFallback = swiperError || !isClient || !swiperReady || !swiperModules;

    return (
        <section className="pb-12 lg:pb-16">
            <div className="container mx-auto px-4 overflow-hidden">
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
                                onClick={() => handleFilterClick(filter.key)}
                                className={`px-4 py-2 text-sm md:text-base font-semibold transition-colors whitespace-nowrap rounded-md ${
                                    activeFilter === filter.key
                                        ? 'bg-[#6D182F] text-white'
                                        : 'text-gray-700 hover:text-[#6D182F] hover:bg-gray-100'
                                }`}
                                type="button"
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Products Display */}
                {filteredProducts.length > 0 ? (
                    <div className="relative mb-8 w-full">
                        {useGridFallback ? (
                            // Fallback grid layout
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {filteredProducts.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        ) : (
                            // Swiper carousel
                            swiperModules && (
                                <>
                                    <swiperModules.Swiper
                                    onSwiper={(swiper) => {
                                        swiperRef.current = swiper;
                                        // Let Swiper initialize naturally - don't force update immediately
                                    }}
                                    modules={[swiperModules.Navigation]}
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
                                >
                                    {filteredProducts.map((product) => (
                                        <swiperModules.SwiperSlide key={product.id}>
                                            <ProductCard product={product} />
                                        </swiperModules.SwiperSlide>
                                    ))}
                                </swiperModules.Swiper>

                                {/* Custom Navigation Buttons */}
                                {filteredProducts.length > 1 && (
                                    <>
                                        <button
                                            onClick={() => {
                                                try {
                                                    swiperRef.current?.slidePrev();
                                                } catch (error) {
                                                    console.error('Swiper navigation error:', error);
                                                    setSwiperError(true);
                                                }
                                            }}
                                            className="swiper-button-prev-explore absolute left-3 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 -translate-x-6 hidden lg:flex items-center justify-center cursor-pointer transition-all hover:scale-110"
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
                                            onClick={() => {
                                                try {
                                                    swiperRef.current?.slideNext();
                                                } catch (error) {
                                                    console.error('Swiper navigation error:', error);
                                                    setSwiperError(true);
                                                }
                                            }}
                                            className="swiper-button-next-explore absolute right-3 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 translate-x-6 hidden lg:flex items-center justify-center cursor-pointer transition-all hover:scale-110"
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
                                </>
                            )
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
