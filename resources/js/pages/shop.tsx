import { Head, router } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { type Product, type Category } from '@/types/models';
import { useState, useCallback, useMemo } from 'react';
import { Filter, X, MapPin, Tag, DollarSign, Star, ChevronDown, ChevronUp } from 'lucide-react';
import Pagination from '@/components/ui/pagination';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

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

    // Collapsible states
    const [isRegionOpen, setIsRegionOpen] = useState(true);
    const [isCategoryOpen, setIsCategoryOpen] = useState(true);
    const [isPriceOpen, setIsPriceOpen] = useState(true);
    const [isRatingOpen, setIsRatingOpen] = useState(true);

    // Helper function to build filter params
    const buildFilterParams = useCallback((overrides?: {
        category?: string;
        region?: string;
        min_price?: number;
        max_price?: number;
        min_rating?: string;
        sort?: string;
    }) => {
        const params: Record<string, string> = {};
        const cat = overrides?.category !== undefined ? overrides.category : selectedCategory;
        const reg = overrides?.region !== undefined ? overrides.region : selectedRegion;
        const minPrice = overrides?.min_price !== undefined ? overrides.min_price : priceRangeState.min;
        const maxPrice = overrides?.max_price !== undefined ? overrides.max_price : priceRangeState.max;
        const rating = overrides?.min_rating !== undefined ? overrides.min_rating : selectedRating;
        const sort = overrides?.sort !== undefined ? overrides.sort : sortBy;

        if (cat) params.category = cat;
        if (reg) params.region = reg;
        if (minPrice > priceRange.min || Math.abs(minPrice - priceRange.min) > 0.01) {
            params.min_price = minPrice.toString();
        }
        if (maxPrice < priceRange.max || Math.abs(maxPrice - priceRange.max) > 0.01) {
            params.max_price = maxPrice.toString();
        }
        if (rating) params.min_rating = rating;
        if (sort !== 'best_selling') params.sort = sort;

        return params;
    }, [selectedCategory, selectedRegion, priceRangeState, selectedRating, sortBy, priceRange]);

    const applyFilters = useCallback(() => {
        const params = buildFilterParams();
        router.get('/shop', params, {
            preserveState: false,
            preserveScroll: true,
        });
    }, [buildFilterParams]);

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

    // Format currency
    const formatCurrency = (amount: number) => {
        return `KShs ${amount.toFixed(0)}`;
    };

    // Price slider handler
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

    // Get active filter count
    const activeFilterCount = useMemo(() => {
        let count = 0;
        if (selectedCategory) count++;
        if (selectedRegion) count++;
        if (priceRangeState.min > priceRange.min || priceRangeState.max < priceRange.max) count++;
        if (selectedRating) count++;
        return count;
    }, [selectedCategory, selectedRegion, priceRangeState, selectedRating, priceRange]);

    return (
        <PublicLayout>
            <Head title="Shop - Browse Our Wine Collection" />

            {/* Banner Section */}
            <section className="relative bg-gradient-to-r from-[#6D182F] to-[#A42062] py-4 lg:py-6 overflow-hidden">
                <div className="container mx-auto px-4 relative z-10">
                    <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
                        <div className="text-center lg:text-left text-white">
                            <h1 className="text-lg md:text-xl lg:text-2xl font-semibold mb-4">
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
                    <aside className={`lg:w-80 flex-shrink-0 ${isMobileFiltersOpen ? 'block fixed inset-0 z-50 lg:relative lg:inset-auto lg:z-auto bg-white lg:bg-transparent overflow-y-auto' : 'hidden lg:block'}`}>
                        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 space-y-4 sticky top-4 lg:max-h-[calc(100vh-2rem)] overflow-y-auto">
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
                                    {selectedCategory && (
                                        <Badge variant="secondary" className="bg-[#6D182F]/10 text-[#6D182F] hover:bg-[#6D182F]/20">
                                            {categories.find(c => c.id.toString() === selectedCategory)?.name || 'Category'}
                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setSelectedCategory('');
                                                    const params = buildFilterParams({ category: '' });
                                                    router.get('/shop', params, { preserveState: false, preserveScroll: true });
                                                }}
                                                className="ml-2 hover:bg-[#6D182F]/20 rounded-full p-0.5"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </Badge>
                                    )}
                                    {selectedRegion && (
                                        <Badge variant="secondary" className="bg-[#6D182F]/10 text-[#6D182F] hover:bg-[#6D182F]/20">
                                            {selectedRegion}
                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setSelectedRegion('');
                                                    const params = buildFilterParams({ region: '' });
                                                    router.get('/shop', params, { preserveState: false, preserveScroll: true });
                                                }}
                                                className="ml-2 hover:bg-[#6D182F]/20 rounded-full p-0.5"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </Badge>
                                    )}
                                    {(priceRangeState.min > priceRange.min || priceRangeState.max < priceRange.max || Math.abs(priceRangeState.min - priceRange.min) > 0.01 || Math.abs(priceRangeState.max - priceRange.max) > 0.01) && (
                                        <Badge variant="secondary" className="bg-[#6D182F]/10 text-[#6D182F] hover:bg-[#6D182F]/20">
                                            {formatCurrency(priceRangeState.min)} - {formatCurrency(priceRangeState.max)}
                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setPriceRangeState({ min: priceRange.min, max: priceRange.max });
                                                    const params = buildFilterParams({ min_price: priceRange.min, max_price: priceRange.max });
                                                    router.get('/shop', params, { preserveState: false, preserveScroll: true });
                                                }}
                                                className="ml-2 hover:bg-[#6D182F]/20 rounded-full p-0.5"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </Badge>
                                    )}
                                    {selectedRating && (
                                        <Badge variant="secondary" className="bg-[#6D182F]/10 text-[#6D182F] hover:bg-[#6D182F]/20">
                                            {selectedRating}+ Stars
                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setSelectedRating('');
                                                    const params = buildFilterParams({ min_rating: '' });
                                                    router.get('/shop', params, { preserveState: false, preserveScroll: true });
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
                                <CollapsibleTrigger className="w-full flex items-center justify-between py-2 hover:bg-gray-50 rounded-lg px-2 -mx-2 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <MapPin className="h-5 w-5 text-[#6D182F]" />
                                        <h3 className="font-semibold text-gray-900 text-base">Region</h3>
                                    </div>
                                    {isRegionOpen ? (
                                        <ChevronUp className="h-4 w-4 text-gray-500" />
                                    ) : (
                                        <ChevronDown className="h-4 w-4 text-gray-500" />
                                    )}
                                </CollapsibleTrigger>
                                <CollapsibleContent className="pt-2">
                                    <div className="space-y-0.5">
                                        {regions.map((region) => {
                                            const regionProducts = products.total;
                                            const isSelected = selectedRegion === region.name;
                                            return (
                                                <label
                                                    key={region.id}
                                                    className={`flex items-center gap-3 cursor-pointer p-2 rounded-lg transition-all ${
                                                        isSelected
                                                            ? 'bg-[#6D182F]/10 border border-[#6D182F]/20'
                                                            : 'hover:bg-gray-50'
                                                    }`}
                                                >
                                                    <input
                                                        type="radio"
                                                        name="region"
                                                        value={region.name}
                                                        checked={isSelected}
                                                        onChange={(e) => {
                                                            setSelectedRegion(e.target.value);
                                                            const params = buildFilterParams({ region: e.target.value });
                                                            router.get('/shop', params, { preserveState: false, preserveScroll: true });
                                                        }}
                                                        className="w-4 h-4 text-[#6D182F] border-gray-300 focus:ring-2 focus:ring-[#6D182F] focus:ring-offset-2 cursor-pointer"
                                                    />
                                                    <span className={`text-sm flex-1 ${isSelected ? 'text-[#6D182F] font-medium' : 'text-gray-700'}`}>
                                                        {region.name}
                                                    </span>
                                                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                                                        {regionProducts}
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </CollapsibleContent>
                            </Collapsible>

                            <Separator />

                            {/* Shop by Category */}
                            <Collapsible open={isCategoryOpen} onOpenChange={setIsCategoryOpen}>
                                <CollapsibleTrigger className="w-full flex items-center justify-between py-2 hover:bg-gray-50 rounded-lg px-2 -mx-2 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <Tag className="h-5 w-5 text-[#6D182F]" />
                                        <h3 className="font-semibold text-gray-900 text-base">Category</h3>
                                    </div>
                                    {isCategoryOpen ? (
                                        <ChevronUp className="h-4 w-4 text-gray-500" />
                                    ) : (
                                        <ChevronDown className="h-4 w-4 text-gray-500" />
                                    )}
                                </CollapsibleTrigger>
                                <CollapsibleContent className="pt-2">
                                    <div className="space-y-0.5 pr-2">
                                        {categories.map((category) => {
                                            const categoryProducts = products.total;
                                            const isSelected = selectedCategory === category.id.toString();
                                            return (
                                                <label
                                                    key={category.id}
                                                    className={`flex items-center gap-3 cursor-pointer p-2 rounded-lg transition-all ${
                                                        isSelected
                                                            ? 'bg-[#6D182F]/10 border border-[#6D182F]/20'
                                                            : 'hover:bg-gray-50'
                                                    }`}
                                                >
                                                    <input
                                                        type="radio"
                                                        name="category"
                                                        value={category.id.toString()}
                                                        checked={isSelected}
                                                        onChange={(e) => {
                                                            setSelectedCategory(e.target.value);
                                                            const params = buildFilterParams({ category: e.target.value });
                                                            router.get('/shop', params, { preserveState: false, preserveScroll: true });
                                                        }}
                                                        className="w-4 h-4 text-[#6D182F] border-gray-300 focus:ring-2 focus:ring-[#6D182F] focus:ring-offset-2 cursor-pointer"
                                                    />
                                                    <span className={`text-sm flex-1 ${isSelected ? 'text-[#6D182F] font-medium' : 'text-gray-700'}`}>
                                                        {category.name}
                                                    </span>
                                                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                                                        {categoryProducts}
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
                                <CollapsibleTrigger className="w-full flex items-center justify-between py-2 hover:bg-gray-50 rounded-lg px-2 -mx-2 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <DollarSign className="h-5 w-5 text-[#6D182F]" />
                                        <h3 className="font-semibold text-gray-900 text-base">Price Range</h3>
                                    </div>
                                    {isPriceOpen ? (
                                        <ChevronUp className="h-4 w-4 text-gray-500" />
                                    ) : (
                                        <ChevronDown className="h-4 w-4 text-gray-500" />
                                    )}
                                </CollapsibleTrigger>
                                <CollapsibleContent className="pt-2">
                                    <div className="space-y-4">
                                        {/* Price Range Visual Bar */}
                                        <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                                            <div
                                                className="absolute h-full bg-[#6D182F] rounded-full transition-all duration-200"
                                                style={{
                                                    left: `${((priceRangeState.min - priceRange.min) / (priceRange.max - priceRange.min)) * 100}%`,
                                                    width: `${((priceRangeState.max - priceRangeState.min) / (priceRange.max - priceRange.min)) * 100}%`,
                                                }}
                                            />
                                        </div>

                                        {/* Price Range Sliders */}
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

                                        {/* Price Input Fields */}
                                        <div className="flex gap-3 pt-2">
                                            <div className="flex-1">
                                                <label className="text-xs text-gray-600 mb-1.5 block font-medium">Min Price</label>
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
                                                <label className="text-xs text-gray-600 mb-1.5 block font-medium">Max Price</label>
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

                                        <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-200">
                                            <span className="font-medium text-gray-700">Full Range:</span> {formatCurrency(priceRange.min)} - {formatCurrency(priceRange.max)}
                                        </div>
                                    </div>
                                </CollapsibleContent>
                            </Collapsible>

                            <Separator />

                            {/* Filter by Rating */}
                            <Collapsible open={isRatingOpen} onOpenChange={setIsRatingOpen}>
                                <CollapsibleTrigger className="w-full flex items-center justify-between py-2 hover:bg-gray-50 rounded-lg px-2 -mx-2 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <Star className="h-5 w-5 text-[#6D182F]" />
                                        <h3 className="font-semibold text-gray-900 text-base">Rating</h3>
                                    </div>
                                    {isRatingOpen ? (
                                        <ChevronUp className="h-4 w-4 text-gray-500" />
                                    ) : (
                                        <ChevronDown className="h-4 w-4 text-gray-500" />
                                    )}
                                </CollapsibleTrigger>
                                <CollapsibleContent className="pt-3">
                                    <div className="space-y-2.5">
                                        {[4, 3, 2, 1].map((rating) => {
                                            const isSelected = selectedRating === rating.toString();
                                            return (
                                                <label
                                                    key={rating}
                                                    className={`flex items-center gap-3 cursor-pointer p-2 rounded-lg transition-all ${
                                                        isSelected
                                                            ? 'bg-[#6D182F]/10 border border-[#6D182F]/20'
                                                            : 'hover:bg-gray-50'
                                                    }`}
                                                >
                                                    <input
                                                        type="radio"
                                                        name="rating"
                                                        value={rating.toString()}
                                                        checked={isSelected}
                                                        onChange={(e) => {
                                                            setSelectedRating(e.target.value);
                                                            const params = buildFilterParams({ min_rating: e.target.value });
                                                            router.get('/shop', params, { preserveState: false, preserveScroll: true });
                                                        }}
                                                        className="w-4 h-4 text-[#6D182F] border-gray-300 focus:ring-2 focus:ring-[#6D182F] focus:ring-offset-2 cursor-pointer"
                                                    />
                                                    <div className="flex items-center gap-2 flex-1">
                                                        <div className="flex items-center gap-0.5">
                                                            {[...Array(5)].map((_, i) => (
                                                                <Star
                                                                    key={i}
                                                                    className={`h-4 w-4 ${
                                                                        i < rating
                                                                            ? 'fill-yellow-400 text-yellow-400'
                                                                            : 'fill-gray-200 text-gray-200'
                                                                    }`}
                                                                />
                                                            ))}
                                                        </div>
                                                        <span className={`text-sm ${isSelected ? 'text-[#6D182F] font-medium' : 'text-gray-700'}`}>
                                                            {rating} & above
                                                        </span>
                                                    </div>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </CollapsibleContent>
                            </Collapsible>

                            {/* Apply and Clear Buttons */}
                            <div className="space-y-2 pt-4 border-t border-gray-200">
                                <Button
                                    onClick={applyFilters}
                                    className="w-full bg-[#6D182F] hover:bg-[#5a1426] text-white font-semibold py-6 shadow-md hover:shadow-lg transition-all"
                                >
                                    Apply Filters
                                </Button>
                                {hasActiveFilters && (
                                    <Button
                                        onClick={clearFilters}
                                        variant="outline"
                                        className="w-full border-gray-300 hover:bg-gray-50 font-medium"
                                    >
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
                                <h2 className="text-2xl font-bold text-gray-900 mb-1">Browse by Shop</h2>
                                <p className="text-sm text-gray-600">
                                    Showing {products.from} to {products.to} of {products.total} items
                                </p>
                            </div>

                            {/* Mobile Filter Toggle */}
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

