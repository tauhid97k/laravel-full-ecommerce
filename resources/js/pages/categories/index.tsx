import { Head, router } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { ProductCard } from '@/components/frontend/common/product-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { type Product, type Category, type Region } from '@/types/models';
import { useState, useCallback, useMemo } from 'react';
import { Filter, X, MapPin, DollarSign, ChevronDown, ChevronUp } from 'lucide-react';
import Pagination from '@/components/ui/pagination';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

interface CategoryPageProps {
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
    regions: Region[];
    priceRange: {
        min: number;
        max: number;
    };
    filters: {
        region: string;
        min_price: string;
        max_price: string;
        sort: string;
    };
    pageTitle: string;
    pageDescription: string;
    currentPath: string;
    bannerImage?: string;
}

export default function CategoryPage({
    products,
    regions,
    priceRange,
    filters,
    pageTitle,
    pageDescription,
    currentPath,
    bannerImage,
}: CategoryPageProps) {
    const [selectedRegion, setSelectedRegion] = useState<string>(filters.region || '');
    const [priceRangeState, setPriceRangeState] = useState({
        min: filters.min_price ? parseFloat(filters.min_price) : priceRange.min,
        max: filters.max_price ? parseFloat(filters.max_price) : priceRange.max,
    });
    const [sortBy, setSortBy] = useState<string>(filters.sort || 'best_selling');
    const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

    const [isRegionOpen, setIsRegionOpen] = useState(true);
    const [isPriceOpen, setIsPriceOpen] = useState(true);

    const buildFilterParams = useCallback((overrides?: {
        region?: string;
        min_price?: number;
        max_price?: number;
        sort?: string;
    }) => {
        const params: Record<string, string> = {};
        const reg = overrides?.region !== undefined ? overrides.region : selectedRegion;
        const minPrice = overrides?.min_price !== undefined ? overrides.min_price : priceRangeState.min;
        const maxPrice = overrides?.max_price !== undefined ? overrides.max_price : priceRangeState.max;
        const sort = overrides?.sort !== undefined ? overrides.sort : sortBy;

        if (reg) params.region = reg;
        if (minPrice > priceRange.min || Math.abs(minPrice - priceRange.min) > 0.01) {
            params.min_price = minPrice.toString();
        }
        if (maxPrice < priceRange.max || Math.abs(maxPrice - priceRange.max) > 0.01) {
            params.max_price = maxPrice.toString();
        }
        if (sort !== 'best_selling') params.sort = sort;

        return params;
    }, [selectedRegion, priceRangeState, sortBy, priceRange]);

    const applyFilters = useCallback(() => {
        const params = buildFilterParams();
        router.get(currentPath, params, {
            preserveState: false,
            preserveScroll: true,
        });
    }, [buildFilterParams, currentPath]);

    const clearFilters = useCallback(() => {
        setSelectedRegion('');
        setPriceRangeState({ min: priceRange.min, max: priceRange.max });
        setSortBy('best_selling');
        router.get(currentPath, {}, { preserveState: false });
    }, [priceRange, currentPath]);

    const handleSortChange = (value: string) => {
        setSortBy(value);
        const params = buildFilterParams({ sort: value });
        router.get(currentPath, params, { preserveState: false, preserveScroll: true });
    };

    const hasActiveFilters = useMemo(() => {
        return !!(
            selectedRegion ||
            priceRangeState.min > priceRange.min ||
            priceRangeState.max < priceRange.max
        );
    }, [selectedRegion, priceRangeState, priceRange]);

    const formatCurrency = (amount: number) => {
        return `KShs ${amount.toFixed(0)}`;
    };

    const handlePriceChange = (type: 'min' | 'max', value: number) => {
        if (type === 'min') {
            setPriceRangeState({
                ...priceRangeState,
                min: Math.min(value, priceRangeState.max),
            });
        } else {
            setPriceRangeState({
                ...priceRangeState,
                max: Math.max(value, priceRangeState.min),
            });
        }
    };

    const activeFilterCount = useMemo(() => {
        let count = 0;
        if (selectedRegion) count++;
        if (priceRangeState.min > priceRange.min || priceRangeState.max < priceRange.max) count++;
        return count;
    }, [selectedRegion, priceRangeState, priceRange]);

    return (
        <PublicLayout>
            <Head title={`${pageTitle} - California Wines Kenya`} />

            {/* Banner Section */}
            <section className="relative bg-gradient-to-r from-[#6D182F] to-[#A42062] py-8 lg:py-12 overflow-hidden">
                <div className="container mx-auto px-4 relative z-10">
                    <div className="text-center text-white">
                        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
                            {pageTitle}
                        </h1>
                        <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto">
                            {pageDescription}
                        </p>
                    </div>
                </div>
                {bannerImage && (
                    <div className="absolute inset-0 opacity-20">
                        <img
                            src={bannerImage}
                            alt={pageTitle}
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}
            </section>

            <div className="container mx-auto px-4 py-8">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Sidebar Filters */}
                    <aside className={`lg:w-72 flex-shrink-0 ${isMobileFiltersOpen ? 'block fixed inset-0 z-50 lg:relative lg:inset-auto lg:z-auto bg-white lg:bg-transparent overflow-y-auto' : 'hidden lg:block'}`}>
                        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 space-y-4 sticky top-4">
                            {/* Header */}
                            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-[#6D182F]/10 rounded-lg">
                                        <Filter className="h-5 w-5 text-[#6D182F]" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900">Filters</h2>
                                        {activeFilterCount > 0 && (
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                {activeFilterCount} active filter{activeFilterCount > 1 ? 's' : ''}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setIsMobileFiltersOpen(false)}
                                    className="lg:hidden"
                                >
                                    <X className="h-5 w-5" />
                                </Button>
                            </div>

                            {/* Active Filters Badges */}
                            {hasActiveFilters && (
                                <div className="flex flex-wrap gap-2 pb-4 border-b border-gray-200">
                                    {selectedRegion && (
                                        <Badge variant="secondary" className="bg-[#6D182F]/10 text-[#6D182F]">
                                            {regions.find(r => r.id.toString() === selectedRegion)?.name || 'Region'}
                                            <button
                                                onClick={() => {
                                                    setSelectedRegion('');
                                                    const params = buildFilterParams({ region: '' });
                                                    router.get(currentPath, params, { preserveState: false, preserveScroll: true });
                                                }}
                                                className="ml-2 hover:bg-[#6D182F]/20 rounded-full p-0.5"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </Badge>
                                    )}
                                    {(priceRangeState.min > priceRange.min || priceRangeState.max < priceRange.max) && (
                                        <Badge variant="secondary" className="bg-[#6D182F]/10 text-[#6D182F]">
                                            {formatCurrency(priceRangeState.min)} - {formatCurrency(priceRangeState.max)}
                                            <button
                                                onClick={() => {
                                                    setPriceRangeState({ min: priceRange.min, max: priceRange.max });
                                                    const params = buildFilterParams({ min_price: priceRange.min, max_price: priceRange.max });
                                                    router.get(currentPath, params, { preserveState: false, preserveScroll: true });
                                                }}
                                                className="ml-2 hover:bg-[#6D182F]/20 rounded-full p-0.5"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </Badge>
                                    )}
                                </div>
                            )}

                            {/* Shop by Region */}
                            <Collapsible open={isRegionOpen} onOpenChange={setIsRegionOpen}>
                                <CollapsibleTrigger className="w-full flex items-center justify-between py-2 hover:bg-gray-50 rounded-lg px-2 -mx-2">
                                    <div className="flex items-center gap-3">
                                        <MapPin className="h-5 w-5 text-[#6D182F]" />
                                        <h3 className="font-semibold text-gray-900">Region</h3>
                                    </div>
                                    {isRegionOpen ? <ChevronUp className="h-4 w-4 text-gray-500" /> : <ChevronDown className="h-4 w-4 text-gray-500" />}
                                </CollapsibleTrigger>
                                <CollapsibleContent className="pt-2">
                                    <div className="space-y-0.5">
                                        {regions.map((region) => {
                                            const isSelected = selectedRegion === region.id.toString();
                                            return (
                                                <label
                                                    key={region.id}
                                                    className={`flex items-center gap-3 cursor-pointer p-2 rounded-lg transition-all ${
                                                        isSelected ? 'bg-[#6D182F]/10 border border-[#6D182F]/20' : 'hover:bg-gray-50'
                                                    }`}
                                                >
                                                    <input
                                                        type="radio"
                                                        name="region"
                                                        value={region.id.toString()}
                                                        checked={isSelected}
                                                        onChange={(e) => {
                                                            setSelectedRegion(e.target.value);
                                                            const params = buildFilterParams({ region: e.target.value });
                                                            router.get(currentPath, params, { preserveState: false, preserveScroll: true });
                                                        }}
                                                        className="w-4 h-4 text-[#6D182F] border-gray-300 focus:ring-2 focus:ring-[#6D182F]"
                                                    />
                                                    <span className={`text-sm ${isSelected ? 'text-[#6D182F] font-medium' : 'text-gray-700'}`}>
                                                        {region.name}
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </CollapsibleContent>
                            </Collapsible>

                            <Separator />

                            {/* Filter by Price */}
                            <Collapsible open={isPriceOpen} onOpenChange={setIsPriceOpen}>
                                <CollapsibleTrigger className="w-full flex items-center justify-between py-2 hover:bg-gray-50 rounded-lg px-2 -mx-2">
                                    <div className="flex items-center gap-3">
                                        <DollarSign className="h-5 w-5 text-[#6D182F]" />
                                        <h3 className="font-semibold text-gray-900">Price Range</h3>
                                    </div>
                                    {isPriceOpen ? <ChevronUp className="h-4 w-4 text-gray-500" /> : <ChevronDown className="h-4 w-4 text-gray-500" />}
                                </CollapsibleTrigger>
                                <CollapsibleContent className="pt-2">
                                    <div className="space-y-4">
                                        <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                                            <div
                                                className="absolute h-full bg-[#6D182F] rounded-full"
                                                style={{
                                                    left: `${((priceRangeState.min - priceRange.min) / (priceRange.max - priceRange.min)) * 100}%`,
                                                    width: `${((priceRangeState.max - priceRangeState.min) / (priceRange.max - priceRange.min)) * 100}%`,
                                                }}
                                            />
                                        </div>

                                        <div className="space-y-4">
                                            <div>
                                                <label className="text-xs font-medium text-gray-700 mb-2 block">
                                                    Minimum: {formatCurrency(priceRangeState.min)}
                                                </label>
                                                <input
                                                    type="range"
                                                    min={priceRange.min}
                                                    max={priceRange.max}
                                                    value={priceRangeState.min}
                                                    onChange={(e) => handlePriceChange('min', parseFloat(e.target.value))}
                                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#6D182F]"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-xs font-medium text-gray-700 mb-2 block">
                                                    Maximum: {formatCurrency(priceRangeState.max)}
                                                </label>
                                                <input
                                                    type="range"
                                                    min={priceRange.min}
                                                    max={priceRange.max}
                                                    value={priceRangeState.max}
                                                    onChange={(e) => handlePriceChange('max', parseFloat(e.target.value))}
                                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#6D182F]"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex gap-3 pt-2">
                                            <div className="flex-1">
                                                <label className="text-xs text-gray-600 mb-1.5 block font-medium">Min</label>
                                                <Input
                                                    type="number"
                                                    min={priceRange.min}
                                                    max={priceRange.max}
                                                    value={priceRangeState.min}
                                                    onChange={(e) => handlePriceChange('min', parseFloat(e.target.value) || priceRange.min)}
                                                    className="w-full text-sm"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <label className="text-xs text-gray-600 mb-1.5 block font-medium">Max</label>
                                                <Input
                                                    type="number"
                                                    min={priceRange.min}
                                                    max={priceRange.max}
                                                    value={priceRangeState.max}
                                                    onChange={(e) => handlePriceChange('max', parseFloat(e.target.value) || priceRange.max)}
                                                    className="w-full text-sm"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </CollapsibleContent>
                            </Collapsible>

                            {/* Apply and Clear Buttons */}
                            <div className="space-y-2 pt-4 border-t border-gray-200">
                                <Button
                                    onClick={applyFilters}
                                    className="w-full bg-[#6D182F] hover:bg-[#5a1426] text-white font-semibold py-6"
                                >
                                    Apply Filters
                                </Button>
                                {hasActiveFilters && (
                                    <Button onClick={clearFilters} variant="outline" className="w-full">
                                        Clear All Filters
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
                                <p className="text-sm text-gray-600">
                                    Showing {products.from || 0} to {products.to || 0} of {products.total} items
                                </p>
                            </div>

                            <Button
                                variant="outline"
                                onClick={() => setIsMobileFiltersOpen(true)}
                                className="lg:hidden relative"
                            >
                                <Filter className="h-4 w-4 mr-2" />
                                Filters
                                {activeFilterCount > 0 && (
                                    <span className="absolute -top-1 -right-1 h-5 w-5 bg-[#6D182F] text-white text-xs rounded-full flex items-center justify-center">
                                        {activeFilterCount}
                                    </span>
                                )}
                            </Button>

                            <div className="flex items-center gap-2">
                                <label className="text-sm text-gray-600 whitespace-nowrap">Sort By:</label>
                                <select
                                    value={sortBy}
                                    onChange={(e) => handleSortChange(e.target.value)}
                                    className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#6D182F]"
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
                                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 mb-8">
                                    {products.data.map((product) => (
                                        <ProductCard key={product.id} product={product} />
                                    ))}
                                </div>

                                {products.last_page > 1 && (
                                    <Pagination
                                        links={products.links}
                                        from={products.from}
                                        to={products.to}
                                        total={products.total}
                                        perPage={products.per_page}
                                        currentPath={currentPath}
                                    />
                                )}
                            </>
                        ) : (
                            <div className="text-center py-12">
                                <p className="text-gray-600 text-lg mb-4">No products found in this category.</p>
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
