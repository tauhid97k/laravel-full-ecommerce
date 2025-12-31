import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { type Product } from '@/types/models';
import { Link } from '@inertiajs/react';
import { useState } from 'react';

interface ProductGridSectionProps {
    products: Product[];
    categories?: Array<{ id: number; name: string; slug: string }>;
}

type FilterType = 'all' | 'by-region' | 'reds' | 'whites' | 'rosé' | 'sweet' | 'sparkling';

export function ProductGridSection({ products, categories = [] }: ProductGridSectionProps) {
    const [activeFilter, setActiveFilter] = useState<FilterType>('all');

    // Filter products based on active filter
    const filteredProducts = products.filter((product) => {
        if (activeFilter === 'all') return true;
        
        const categoryNames = product.categories?.map(cat => cat.name.toLowerCase()) || [];
        
        switch (activeFilter) {
            case 'reds':
                return categoryNames.some(name => name.includes('red'));
            case 'whites':
                return categoryNames.some(name => name.includes('white'));
            case 'rosé':
                return categoryNames.some(name => name.includes('rosé') || name.includes('rose'));
            case 'sweet':
                return categoryNames.some(name => name.includes('sweet'));
            case 'sparkling':
                return categoryNames.some(name => name.includes('sparkling'));
            case 'by-region':
                // Filter by region categories (you may need to adjust this based on your category structure)
                return categoryNames.some(name => 
                    name.includes('california') || 
                    name.includes('washington') || 
                    name.includes('region')
                );
            default:
                return true;
        }
    });

    const filters: Array<{ key: FilterType; label: string }> = [
        { key: 'all', label: 'All Wines' },
        { key: 'by-region', label: 'By Region' },
        { key: 'reds', label: 'Reds' },
        { key: 'whites', label: 'Whites' },
        { key: 'rosé', label: 'Rosé' },
        { key: 'sweet', label: 'Sweet' },
        { key: 'sparkling', label: 'Sparkling' },
    ];

    return (
        <section className="bg-[#FDFDFC] py-16 lg:py-24">
            <div className="container mx-auto px-4">
                {/* Section Header */}
                <div className="text-center mb-8 lg:mb-12">
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3">
                        Explore Our Premium Wines
                    </h2>
                </div>

                {/* Filter Navigation */}
                <div className="flex flex-wrap justify-center gap-4 md:gap-6 mb-12 border-b border-gray-200 pb-4">
                    {filters.map((filter) => (
                        <button
                            key={filter.key}
                            onClick={() => setActiveFilter(filter.key)}
                            className={`text-sm md:text-base font-semibold pb-2 transition-colors relative ${
                                activeFilter === filter.key
                                    ? 'text-[#6D182F]'
                                    : 'text-gray-600 hover:text-[#6D182F]'
                            }`}
                        >
                            {filter.label}
                            {activeFilter === filter.key && (
                                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#6D182F]" />
                            )}
                        </button>
                    ))}
                </div>

                {/* Product Grid */}
                {filteredProducts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                        {filteredProducts.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <p className="text-gray-600 text-lg">No products found for this filter.</p>
                    </div>
                )}

                {/* View All Wines Button */}
                <div className="text-center mt-8">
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

