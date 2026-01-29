import { ProductCard } from '@/components/frontend/common/product-card';
import { Button } from '@/components/ui/button';
import { type Product } from '@/types/models';
import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import type { Swiper as SwiperType } from 'swiper';
import type { SwiperProps, SwiperSlideProps } from 'swiper/react';

type SwiperComponent = React.FC<SwiperProps & { children?: React.ReactNode }>;
type SwiperSlideComponent = React.FC<SwiperSlideProps & { children?: React.ReactNode }>;
type SwiperModule = typeof import('swiper/modules').Navigation;

interface ProductGridSectionProps {
    products: Product[];
}

export function ProductGridSection({ products = [] as Product[] }: ProductGridSectionProps) {
    const swiperRef = useRef<SwiperType | null>(null);
    const [isClient] = useState(() => typeof window !== 'undefined');
    const [swiperReady, setSwiperReady] = useState(false);
    const [swiperModules, setSwiperModules] = useState<{
        Swiper: SwiperComponent;
        SwiperSlide: SwiperSlideComponent;
        Navigation: SwiperModule;
        Autoplay: SwiperModule;
    } | null>(null);

    useEffect(() => {
        if (!isClient || swiperModules) return;

        Promise.all([
            import('swiper/react'),
            import('swiper/modules')
        ]).then(([reactModule, modulesModule]) => {
            try {
                setSwiperModules({
                    Swiper: reactModule.Swiper as SwiperComponent,
                    SwiperSlide: reactModule.SwiperSlide as SwiperSlideComponent,
                    Navigation: modulesModule.Navigation,
                    Autoplay: modulesModule.Autoplay,
                });
                setSwiperReady(true);
            } catch (error) {
                console.error('Failed to initialize Swiper modules:', error);
            }
        }).catch((error) => {
            console.error('Failed to load Swiper:', error);
        });
    }, [isClient, swiperModules]);

    if (products.length === 0) {
        return null;
    }

    return (
        <section className="py-12 lg:py-16">
            <div className="container mx-auto px-4">
                {/* Section Header */}
                <div className="text-center mb-8 lg:mb-12">
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3">
                        Explore Our Beers & Spirits
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Discover our curated selection of premium beers and spirits
                    </p>
                </div>

                {/* Swiper Carousel */}
                <div className="relative mb-8">
                    {isClient && swiperReady && swiperModules ? (
                        <>
                            <swiperModules.Swiper
                                onSwiper={(swiper: SwiperType) => {
                                    swiperRef.current = swiper;
                                }}
                                modules={[swiperModules.Navigation, swiperModules.Autoplay]}
                                navigation={{
                                    nextEl: '.swiper-button-next-spirits',
                                    prevEl: '.swiper-button-prev-spirits',
                                }}
                                spaceBetween={24}
                                slidesPerView={2}
                                loop={true}
                                autoplay={{
                                    delay: 4000,
                                    disableOnInteraction: false,
                                }}
                                breakpoints={{
                                    640: {
                                        slidesPerView: 2,
                                    },
                                    1024: {
                                        slidesPerView: 3,
                                    },
                                    1280: {
                                        slidesPerView: 4,
                                    },
                                }}
                                className="!pb-4"
                            >
                                {products.map((product) => (
                                    <swiperModules.SwiperSlide key={product.id}>
                                        <ProductCard product={product} />
                                    </swiperModules.SwiperSlide>
                                ))}
                            </swiperModules.Swiper>

                            {/* Custom Navigation Buttons */}
                            <button
                                onClick={() => swiperRef.current?.slidePrev()}
                                className="swiper-button-prev-spirits absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 -translate-x-6 hidden lg:flex items-center justify-center cursor-pointer"
                                aria-label="Previous"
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
                                className="swiper-button-next-spirits absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 translate-x-6 hidden lg:flex items-center justify-center cursor-pointer"
                                aria-label="Next"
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
                    ) : (
                        // Fallback grid for SSR
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {products.slice(0, 4).map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </div>

                {/* View All Button */}
                <div className="text-center">
                    <Button
                        asChild
                        className="bg-[#6D182F] hover:bg-[#5a1426] text-white px-8 py-6 text-lg font-semibold rounded-md"
                    >
                        <Link href="/shop">View All Products</Link>
                    </Button>
                </div>
            </div>
        </section>
    );
}

