import { ProductCard } from '@/components/frontend/common/product-card';
import { type Product } from '@/types/models';
import { useEffect, useRef, useState } from 'react';
import type { Swiper as SwiperType } from 'swiper';
import type { Swiper as SwiperClass, SwiperSlide as SwiperSlideClass } from 'swiper/react';
import type { Navigation } from 'swiper/modules';

interface ProductCarouselProps {
    title?: string;
    subtitle?: string;
    products: Product[];
}

export function ProductCarousel({
    title = 'Shop Our Best Sellers in Wine',
    subtitle = 'Our most loved bottles, chosen by true wine enthusiasts.',
    products,
}: ProductCarouselProps) {
    const swiperRef = useRef<SwiperType | null>(null);
    const [swiperError, setSwiperError] = useState(false);
    const [swiperReady, setSwiperReady] = useState(false);
    const [swiperModules, setSwiperModules] = useState<{
        Swiper: typeof SwiperClass;
        SwiperSlide: typeof SwiperSlideClass;
        Navigation: typeof Navigation;
    } | null>(null);

    useEffect(() => {
        if (typeof window === 'undefined' || swiperModules) return;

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
    }, [swiperModules]);

    // Update Swiper after it's initialized and DOM is ready
    useEffect(() => {
        if (typeof window !== 'undefined' && swiperRef.current && !swiperError && swiperModules) {
            const timer = setTimeout(() => {
                if (swiperRef.current && swiperRef.current.el) {
                    try {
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
    }, [products.length, swiperError, swiperModules]);

    // Handle window resize
    useEffect(() => {
        if (typeof window === 'undefined' || swiperError) return;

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
    }, [swiperError]);

    if (!products || products.length === 0) {
        return null;
    }

    // Fallback to grid if Swiper fails or not loaded
    const useGridFallback = swiperError || typeof window === 'undefined' || !swiperReady || !swiperModules;

    return (
        <section className="py-12 lg:py-16">
            <div className="container mx-auto px-4 lg:px-4 overflow-hidden">
                {/* Section Header */}
                <div className="text-center mb-8 lg:mb-12">
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3">
                        {title}
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        {subtitle}
                    </p>
                </div>

                {/* Swiper Carousel Container */}
                <div className="relative w-full">
                    {useGridFallback ? (
                        // Fallback grid layout
                        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                            {products.map((product, index) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    highlighted={index === 3}
                                />
                            ))}
                        </div>
                    ) : (
                        // Swiper carousel
                        swiperModules && (
                            <>
                                <swiperModules.Swiper
                                onSwiper={(swiper: SwiperType) => {
                                    swiperRef.current = swiper;
                                    // Let Swiper initialize naturally - don't force update immediately
                                }}
                                modules={[swiperModules.Navigation]}
                                spaceBetween={24}
                                slidesPerView={2}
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
                                className="product-carousel-swiper"
                                updateOnWindowResize={true}
                                observer={true}
                                observeParents={true}
                                watchSlidesProgress={true}
                                loop={false}
                            >
                                {products.map((product, index) => (
                                    <swiperModules.SwiperSlide key={product.id}>
                                        <ProductCard
                                            product={product}
                                            highlighted={index === 3}
                                        />
                                    </swiperModules.SwiperSlide>
                                ))}
                            </swiperModules.Swiper>

                            {/* Custom Navigation Buttons */}
                            {products.length > 1 && (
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
                                        className="swiper-button-prev-carousel absolute left-3 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 -translate-x-6 hidden lg:flex items-center justify-center cursor-pointer transition-all hover:scale-110"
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
                                        className="swiper-button-next-carousel absolute right-3 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 translate-x-6 hidden lg:flex items-center justify-center cursor-pointer transition-all hover:scale-110"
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
            </div>
        </section>
    );
}
