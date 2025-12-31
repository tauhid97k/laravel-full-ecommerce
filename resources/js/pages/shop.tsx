import { Head, Link, router } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { type Product, type Category } from '@/types/models';
import { useState, useCallback, useMemo } from 'react';
import { Filter, X } from 'lucide-react';
import Pagination from '@/components/ui/pagination';

interface ShopProps {
    products: {
        data: Product[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
        links: Array<{
            url: string | null;
            label: string;
            active: boolean;
        }>;
    };
    categories: Category[];
    regions: Category[];
    priceRange: {
        min: number;
        max: number;
    };
    filters: {
        category: string;
        region: string;
        min_price: string;
        max_price: string;
        min_rating: string;
        sort: string;
    };
}

export default function Shop({ products, categories, regions, priceRange, filters }: ShopProps) {
    const [selectedCategory, setSelectedCategory] = useState<string>(filters.category || '');
    const [selectedRegion, setSelectedRegion] = useState<string>(filters.region || '');
    const [priceRangeState, setPriceRangeState] = useState({
        min: filters.min_price ? parseFloat(filters.min_price) : priceRange.min,
        max: filters.max_price ? parseFloat(filters.max_price) : priceRange.max,
    });
    const [selectedRating, setSelectedRating] = useState<string>(filters.min_rating || '');
    const [sortBy, setSortBy] = useState<string>(filters.sort || 'best_selling');
    const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

    const applyFilters = useCallback(() => {
        const params: Record<string, string> = {};
        
        if (selectedCategory) params.category = selectedCategory;
        if (selectedRegion) params.region = selectedRegion;
        if (priceRangeState.min > priceRange.min) params.min_price = priceRangeState.min.toString();
        if (priceRangeState.max < priceRange.max) params.max_price = priceRangeState.max.toString();
        if (selectedRating) params.min_rating = selectedRating;
        if (sortBy !== 'best_selling') params.sort = sortBy;
        
        router.get('/shop', params, {
            preserveState: false,
            preserveScroll: true,
        });
    }, [selectedCategory, selectedRegion, priceRangeState, selectedRating, sortBy]);

    const clearFilters = useCallback(() => {
        setSelectedCategory('');
        setSelectedRegion('');
        setPriceRangeState({ min: priceRange.min, max: priceRange.max });
        setSelectedRating('');
        setSortBy('best_selling');
        router.get('/shop', {}, { preserveState: false });
    }, [priceRange]);

    const handleSortChange = (value: string) => {
        setSortBy(value);
        const params: Record<string, string> = { ...filters, sort: value };
        router.get('/shop', params, { preserveState: false, preserveScroll: true });
    };

    const hasActiveFilters = useMemo(() => {
        return !!(
            selectedCategory ||
            selectedRegion ||
            priceRangeState.min > priceRange.min ||
            priceRangeState.max < priceRange.max ||
            selectedRating
        );
    }, [selectedCategory, selectedRegion, priceRangeState, selectedRating, priceRange]);

    return (
        <PublicLayout>
            <Head title="Shop - Browse Our Wine Collection" />
            
            {/* Banner Section */}
            <section className="relative bg-gradient-to-r from-[#6D182F] to-[#A42062] py-16 lg:py-24 overflow-hidden">
                <div className="container mx-auto px-4 relative z-10">
                    <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
                        <div className="text-center lg:text-left text-white">
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
                                Reward Yourself with Our
                                <br />
                                <span className="text-yellow-400">Sophisticated Wines</span>
                            </h1>
                        </div>
                        <div className="relative w-full lg:w-auto">
                            <img
                                src="/images/wine-banner.png"
                                alt="Wine Collection"
                                className="max-w-md mx-auto lg:max-w-lg"
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                }}
                            />
                        </div>
                    </div>
                </div>
            </section>

            <div className="container mx-auto px-4 py-8">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Sidebar Filters */}
                    <aside className={`lg:w-64 flex-shrink-0 ${isMobileFiltersOpen ? 'block' : 'hidden lg:block'}`}>
                        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6 sticky top-4">
                            {/* Mobile Close Button */}
                            <div className="flex items-center justify-between lg:hidden mb-4">
                                <h2 className="text-xl font-bold">Filters</h2>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setIsMobileFiltersOpen(false)}
                                >
                                    <X className="h-5 w-5" />
                                </Button>
                            </div>

                            {/* Shop by Region */}
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-3">Shop by Region</h3>
                                <div className="space-y-2">
                                    {regions.map((region) => {
                                        const regionProducts = products.total; // This would need to be calculated per region
                                        return (
                                            <label
                                                key={region.id}
                                                className="flex items-center gap-2 cursor-pointer hover:text-[#6D182F]"
                                            >
                                                <input
                                                    type="radio"
                                                    name="region"
                                                    value={region.name}
                                                    checked={selectedRegion === region.name}
                                                    onChange={(e) => setSelectedRegion(e.target.value)}
                                                    className="w-4 h-4 text-[#6D182F] border-gray-300 focus:ring-[#6D182F]"
                                                />
                                                <span className="text-sm">{region.name}</span>
                                                <span className="text-xs text-gray-500 ml-auto">
                                                    ({regionProducts})
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Shop by Category */}
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-3">Shop by Category</h3>
                                <div className="space-y-2 max-h-64 overflow-y-auto">
                                    {categories.map((category) => {
                                        const categoryProducts = products.total; // This would need to be calculated per category
                                        return (
                                            <label
                                                key={category.id}
                                                className="flex items-center gap-2 cursor-pointer hover:text-[#6D182F]"
                                            >
                                                <input
                                                    type="radio"
                                                    name="category"
                                                    value={category.id.toString()}
                                                    checked={selectedCategory === category.id.toString()}
                                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                                    className="w-4 h-4 text-[#6D182F] border-gray-300 focus:ring-[#6D182F]"
                                                />
                                                <span className="text-sm">{category.name}</span>
                                                <span className="text-xs text-gray-500 ml-auto">
                                                    ({categoryProducts})
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Filter by Price */}
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-3">Filter by Price</h3>
                                <div className="space-y-4">
                                    <div className="flex gap-2">
                                        <Input
                                            type="number"
                                            placeholder="Min"
                                            value={priceRangeState.min}
                                            onChange={(e) =>
                                                setPriceRangeState({
                                                    ...priceRangeState,
                                                    min: parseFloat(e.target.value) || priceRange.min,
                                                })
                                            }
                                            className="w-full"
                                        />
                                        <Input
                                            type="number"
                                            placeholder="Max"
                                            value={priceRangeState.max}
                                            onChange={(e) =>
                                                setPriceRangeState({
                                                    ...priceRangeState,
                                                    max: parseFloat(e.target.value) || priceRange.max,
                                                })
                                            }
                                            className="w-full"
                                        />
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        Range: KShs {priceRange.min.toFixed(0)} - KShs {priceRange.max.toFixed(0)}
                                    </div>
                                </div>
                            </div>

                            {/* Filter by Rating */}
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-3">Ratings</h3>
                                <div className="space-y-2">
                                    {[4, 3, 2, 1].map((rating) => (
                                        <label
                                            key={rating}
                                            className="flex items-center gap-2 cursor-pointer hover:text-[#6D182F]"
                                        >
                                            <input
                                                type="radio"
                                                name="rating"
                                                value={rating.toString()}
                                                checked={selectedRating === rating.toString()}
                                                onChange={(e) => setSelectedRating(e.target.value)}
                                                className="w-4 h-4 text-[#6D182F] border-gray-300 focus:ring-[#6D182F]"
                                            />
                                            <span className="text-sm">{rating} & above</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Apply and Clear Buttons */}
                            <div className="space-y-2 pt-4 border-t">
                                <Button
                                    onClick={applyFilters}
                                    className="w-full bg-[#6D182F] hover:bg-[#5a1426] text-white"
                                >
                                    Apply Filters
                                </Button>
                                {hasActiveFilters && (
                                    <Button
                                        onClick={clearFilters}
                                        variant="outline"
                                        className="w-full"
                                    >
                                        Clear All
                                    </Button>
                                )}
                            </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <div className="flex-1">
                        {/* Header */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-1">Browse by Shop</h2>
                                <p className="text-sm text-gray-600">
                                    Showing {products.from} to {products.to} of {products.total} items
                                </p>
                            </div>
                            
                            {/* Mobile Filter Toggle */}
                            <Button
                                variant="outline"
                                onClick={() => setIsMobileFiltersOpen(true)}
                                className="lg:hidden"
                            >
                                <Filter className="h-4 w-4 mr-2" />
                                Filters
                            </Button>

                            {/* Sort Dropdown */}
                            <div className="flex items-center gap-2">
                                <label className="text-sm text-gray-600 whitespace-nowrap">Sort By:</label>
                                <select
                                    value={sortBy}
                                    onChange={(e) => handleSortChange(e.target.value)}
                                    className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#6D182F] focus:border-transparent"
                                >
                                    <option value="best_selling">Best Selling</option>
                                    <option value="price_low">Price: Low to High</option>
                                    <option value="price_high">Price: High to Low</option>
                                    <option value="newest">Newest First</option>
                                </select>
                            </div>
                        </div>

                        {/* Products Grid */}
                        {products.data.length > 0 ? (
                            <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                                    {products.data.map((product) => (
                                        <ProductCard key={product.id} product={product} />
                                    ))}
                                </div>

                                {/* Pagination */}
                                {products.last_page > 1 && (
                                    <Pagination
                                        links={products.links}
                                        from={products.from}
                                        to={products.to}
                                        total={products.total}
                                        perPage={products.per_page}
                                        currentPath="/shop"
                                    />
                                )}
                            </>
                        ) : (
                            <div className="text-center py-12">
                                <p className="text-gray-600 text-lg mb-4">No products found matching your filters.</p>
                                <Button onClick={clearFilters} variant="outline">
                                    Clear Filters
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}

