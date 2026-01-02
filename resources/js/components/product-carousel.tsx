import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { type Product } from '@/types/models';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';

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
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: 'left' | 'right') => {
        if (!scrollContainerRef.current) return;

        const scrollAmount = 400;
        const currentScroll = scrollContainerRef.current.scrollLeft;
        const newScroll =
            direction === 'left'
                ? currentScroll - scrollAmount
                : currentScroll + scrollAmount;

        scrollContainerRef.current.scrollTo({
            left: newScroll,
            behavior: 'smooth',
        });
    };

    if (!products || products.length === 0) {
        return null;
    }

    return (
        <section className="py-16 lg:py-24">
            <div className="container mx-auto px-4">
                {/* Section Header */}
                <div className="text-center mb-8 lg:mb-12">
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3">
                        {title}
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        {subtitle}
                    </p>
                </div>

                {/* Carousel Container */}
                <div className="relative">
                    {/* Left Arrow */}
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => scroll('left')}
                        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 -translate-x-6 hidden lg:flex"
                    >
                        <ChevronLeft className="h-6 w-6 text-gray-400" />
                    </Button>

                    {/* Scrollable Product Cards */}
                    <div
                        ref={scrollContainerRef}
                        className="flex gap-6 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
                        style={{
                            scrollbarWidth: 'none',
                            msOverflowStyle: 'none',
                            WebkitOverflowScrolling: 'touch',
                        }}
                    >
                        {products.map((product, index) => (
                            <div
                                key={product.id}
                                className="flex-shrink-0 w-[280px] md:w-[320px]"
                            >
                                <ProductCard
                                    product={product}
                                    highlighted={index === 3} // Highlight 4th card (index 3)
                                />
                            </div>
                        ))}
                    </div>

                    {/* Right Arrow */}
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => scroll('right')}
                        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 translate-x-6 hidden lg:flex"
                    >
                        <ChevronRight className="h-6 w-6 text-[#6D182F]" />
                    </Button>
                </div>
            </div>
        </section>
    );
}

