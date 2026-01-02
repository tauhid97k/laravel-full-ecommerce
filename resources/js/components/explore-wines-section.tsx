import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { type Product } from '@/types/models';
import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState } from 'react';

interface ExploreWinesSectionProps {
    products: Product[];
}

type FilterType = 'all' | 'by-region' | 'reds' | 'whites' | 'rose' | 'sweet' | 'sparkling';

export function ExploreWinesSection({ products }: ExploreWinesSectionProps) {
    const [activeFilter, setActiveFilter] = useState<FilterType>('all');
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

    // Reset scroll position when filter changes
    const handleFilterChange = (filter: FilterType) => {
        setActiveFilter(filter);
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTo({
                left: 0,
                behavior: 'smooth',
            });
        }
    };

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
                // For now, show all for by-region (can be enhanced later)
                return true;
            default:
                return true;
        }
    });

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
        <section className=" py-16 lg:py-24">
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
                                onClick={() => handleFilterChange(filter.key)}
                                className={`px-4 py-2 text-sm md:text-base font-semibold transition-colors whitespace-nowrap ${
                                    activeFilter === filter.key
                                        ? 'bg-[#6D182F] text-white rounded-md'
                                        : 'text-gray-700 hover:text-[#6D182F]'
                                }`}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Carousel Container */}
                <div className="relative mb-8">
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
                        {filteredProducts.length > 0 ? (
                            filteredProducts.map((product) => (
                                <div
                                    key={product.id}
                                    className="flex-shrink-0 w-[280px] md:w-[320px]"
                                >
                                    <ProductCard product={product} />
                                </div>
                            ))
                        ) : (
                            <div className="w-full text-center py-12">
                                <p className="text-gray-600 text-lg">No wines found for this category.</p>
                            </div>
                        )}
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

