import { Head, Link, router } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { ProductCard } from '@/components/frontend/common/product-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { type Product, type ProductReview } from '@/types/models';
import { useState, useRef } from 'react';
import { Minus, Plus, ShoppingCart, Heart, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { toast } from 'sonner';
import Pagination from '@/components/ui/pagination';

interface Props {
    product: Product;
    relatedProducts: Product[];
    reviews: {
        data: ProductReview[];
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
}

function StarRating({ rating, size = 'md' }: { rating: number; size?: 'sm' | 'md' | 'lg' }) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    const starSize = size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-6 w-6' : 'h-4 w-4';

    return (
        <div className="flex items-center gap-0.5">
            {[...Array(fullStars)].map((_, i) => (
                <Star key={i} className={`${starSize} fill-yellow-400 text-yellow-400`} />
            ))}
            {hasHalfStar && (
                <div className="relative">
                    <Star className={`${starSize} text-gray-300`} />
                    <Star className={`${starSize} fill-yellow-400 text-yellow-400 absolute top-0 left-0 overflow-hidden`} style={{ width: '50%' }} />
                </div>
            )}
            {[...Array(emptyStars)].map((_, i) => (
                <Star key={i} className={`${starSize} text-gray-300`} />
            ))}
        </div>
    );
}

export default function ProductShow({ product, relatedProducts, reviews }: Props) {
    const [quantity, setQuantity] = useState(1);
    const [isAdding, setIsAdding] = useState(false);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const relatedProductsRef = useRef<HTMLDivElement>(null);

    const handleDecrease = () => {
        if (quantity > 1) {
            setQuantity(quantity - 1);
        }
    };

    const handleIncrease = () => {
        setQuantity(quantity + 1);
    };

    const handleAddToCart = async () => {
        if (isAdding) return;

        setIsAdding(true);

        try {
            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content');

            const response = await fetch('/cart', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken || '',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    product_id: product.id,
                    quantity: quantity,
                }),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                toast.success(data.message || 'Product added to cart');

                // Refresh cart count
                fetch('/cart/count')
                    .then(res => res.json())
                    .then(data => {
                        window.dispatchEvent(new CustomEvent('cart-updated', { detail: { count: data.count } }));
                    })
                    .catch(() => {});

                setQuantity(1);
            } else {
                toast.error(data.message || 'Failed to add product to cart');
            }
        } catch (error) {
            toast.error('Failed to add product to cart. Please try again.');
        } finally {
            setIsAdding(false);
        }
    };

    const scrollRelatedProducts = (direction: 'left' | 'right') => {
        if (!relatedProductsRef.current) return;
        const scrollAmount = 400;
        const currentScroll = relatedProductsRef.current.scrollLeft;
        const newScroll = direction === 'left' ? currentScroll - scrollAmount : currentScroll + scrollAmount;
        relatedProductsRef.current.scrollTo({ left: newScroll, behavior: 'smooth' });
    };

    const origin = product.categories?.[0]?.name || 'California';
    const wineType = product.categories?.find(cat => {
        const name = cat.name.toLowerCase();
        return name.includes('red') || name.includes('white') || name.includes('rosé') || name.includes('rose');
    })?.name || 'Red Wine';

    // Get rating distribution
    const ratingDistribution = product.rating_distribution || {};
    const totalReviews = product.review_count || 0;
    const averageRating = product.average_rating || 0;

    // Calculate percentages for each rating
    const ratingPercentages: Record<number, number> = {};
    for (let i = 5; i >= 1; i--) {
        const count = ratingDistribution[i] || 0;
        ratingPercentages[i] = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
    }

    return (
        <PublicLayout>
            <Head title={product.name} />

            <div className="container mx-auto px-4 py-8">
                {/* Product Header Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                    {/* Product Image */}
                    <div className="flex justify-center items-start">
                        {product.featured_image_url ? (
                            <img
                                src={product.featured_image_url}
                                alt={product.name}
                                className="max-w-md w-full h-auto object-contain"
                            />
                        ) : (
                            <div className="w-full h-96 bg-gray-100 flex items-center justify-center rounded-lg">
                                <span className="text-gray-400">No Image</span>
                            </div>
                        )}
                    </div>

                    {/* Product Info */}
                    <div className="space-y-6">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                                {product.name}
                            </h1>

                            {/* Rating */}
                            <div className="flex items-center gap-2 mb-4">
                                <StarRating rating={averageRating} size="md" />
                                <span className="text-sm text-gray-600">
                                    ({totalReviews} {totalReviews === 1 ? 'review' : 'reviews'})
                                </span>
                            </div>

                            {/* Price */}
                            <div className="mb-4">
                                <span className="text-3xl font-bold text-gray-900">
                                    {product.formatted_discounted_price || product.formatted_price || 'KShs 0.00'}
                                </span>
                                {product.formatted_discounted_price && product.formatted_price && (
                                    <span className="ml-2 text-lg text-gray-500 line-through">
                                        {product.formatted_price}
                                    </span>
                                )}
                                {product.discount_percentage && (
                                    <span className="ml-2 text-sm font-semibold text-[#6D182F]">
                                        {product.discount_percentage}% Off
                                    </span>
                                )}
                            </div>

                            {/* Short Description */}
                            <p className="text-gray-600 leading-relaxed mb-6">
                                {product.description
                                    ? product.description.replace(/<[^>]*>/g, '').substring(0, 200) + '...'
                                    : 'A premium wine selection from our collection.'}
                            </p>
                        </div>

                        {/* Quantity and Add to Cart */}
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 border border-gray-300 rounded-md">
                                <button
                                    onClick={handleDecrease}
                                    disabled={quantity <= 1}
                                    className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <Minus className="h-4 w-4" />
                                </button>
                                <span className="w-12 text-center font-medium">{quantity}</span>
                                <button
                                    onClick={handleIncrease}
                                    className="p-2 hover:bg-gray-100 transition-colors"
                                >
                                    <Plus className="h-4 w-4" />
                                </button>
                            </div>

                            <Button
                                onClick={handleAddToCart}
                                disabled={isAdding || !product.stock_count || product.stock_count === 0}
                                className="flex-1 bg-[#6D182F] hover:bg-[#5a1426] text-white font-semibold py-6 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ShoppingCart className="h-5 w-5 mr-2" />
                                {isAdding ? 'Adding...' : 'Add to Cart'}
                            </Button>

                            <Button
                                variant="outline"
                                size="icon"
                                onClick={() => setIsWishlisted(!isWishlisted)}
                                className={`h-12 w-12 ${isWishlisted ? 'text-red-500' : ''}`}
                            >
                                <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-current' : ''}`} />
                            </Button>
                        </div>

                        {/* Specifications */}
                        <div className="border-t pt-6">
                            <h3 className="font-semibold text-gray-900 mb-4">Specifications</h3>
                            <div className="space-y-2 text-sm">
                                <div className="flex">
                                    <span className="font-medium text-gray-700 w-32">Category:</span>
                                    <span className="text-gray-600">{wineType}</span>
                                </div>
                                <div className="flex">
                                    <span className="font-medium text-gray-700 w-32">Body:</span>
                                    <span className="text-gray-600">Full body</span>
                                </div>
                                <div className="flex">
                                    <span className="font-medium text-gray-700 w-32">Region:</span>
                                    <span className="text-gray-600">{origin}</span>
                                </div>
                                {product.categories && product.categories.length > 0 && (
                                    <div className="flex">
                                        <span className="font-medium text-gray-700 w-32">Grapes:</span>
                                        <span className="text-gray-600">
                                            {product.categories.map(cat => cat.name).join(', ')}
                                        </span>
                                    </div>
                                )}
                                <div className="flex">
                                    <span className="font-medium text-gray-700 w-32">Alcohol:</span>
                                    <span className="text-gray-600">13.5%</span>
                                </div>
                                {averageRating > 0 && (
                                    <div className="flex">
                                        <span className="font-medium text-gray-700 w-32">Rating:</span>
                                        <div className="flex items-center gap-2">
                                            <StarRating rating={averageRating} size="sm" />
                                            <span className="text-gray-600">{averageRating.toFixed(1)}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Product Information Tabs */}
                {(product.description || (product.attributes && product.attributes.length > 0)) && (
                    <div className="mb-12">
                        <Tabs defaultValue="description" className="w-full">
                            <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
                                <TabsTrigger
                                    value="description"
                                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#6D182F] data-[state=active]:text-[#6D182F] px-6 py-3"
                                >
                                    Description
                                </TabsTrigger>
                                {product.attributes?.map((attr) => (
                                    <TabsTrigger
                                        key={attr.id}
                                        value={`attr-${attr.id}`}
                                        className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#6D182F] data-[state=active]:text-[#6D182F] px-6 py-3"
                                    >
                                        {attr.title}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                            <TabsContent value="description" className="pt-6">
                                {product.description ? (
                                    <div
                                        className="prose max-w-none text-gray-600 leading-relaxed"
                                        dangerouslySetInnerHTML={{ __html: product.description }}
                                    />
                                ) : (
                                    <p className="text-gray-500">No description available.</p>
                                )}
                            </TabsContent>
                            {product.attributes?.map((attr) => (
                                <TabsContent key={attr.id} value={`attr-${attr.id}`} className="pt-6">
                                    <div
                                        className="prose max-w-none text-gray-600 leading-relaxed"
                                        dangerouslySetInnerHTML={{ __html: attr.content }}
                                    />
                                </TabsContent>
                            ))}
                        </Tabs>
                    </div>
                )}

                {/* Related Products Section */}
                {relatedProducts.length > 0 && (
                    <div className="mb-12">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Related Products</h2>
                        <div className="relative">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => scrollRelatedProducts('left')}
                                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 -translate-x-6 hidden lg:flex"
                            >
                                <ChevronLeft className="h-6 w-6 text-gray-400" />
                            </Button>

                            <div
                                ref={relatedProductsRef}
                                className="flex gap-6 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
                                style={{
                                    scrollbarWidth: 'none',
                                    msOverflowStyle: 'none',
                                }}
                            >
                                {relatedProducts.map((relatedProduct) => (
                                    <div
                                        key={relatedProduct.id}
                                        className="flex-shrink-0 w-[280px] md:w-[320px]"
                                    >
                                        <ProductCard product={relatedProduct} />
                                    </div>
                                ))}
                            </div>

                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => scrollRelatedProducts('right')}
                                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 translate-x-6 hidden lg:flex"
                            >
                                <ChevronRight className="h-6 w-6 text-[#6D182F]" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* Customer Reviews Section */}
                <div className="mb-12">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Reviews</h2>

                    {/* Overall Rating Summary */}
                    <div className="bg-gray-50 rounded-lg p-6 mb-8">
                        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                            <div className="text-center">
                                <div className="text-5xl font-bold text-gray-900 mb-2">
                                    {averageRating.toFixed(1)}
                                </div>
                                <StarRating rating={averageRating} size="lg" />
                                <p className="text-sm text-gray-600 mt-2">
                                    based on {totalReviews} {totalReviews === 1 ? 'rating' : 'ratings'}
                                </p>
                            </div>

                            {/* Rating Distribution */}
                            <div className="flex-1 space-y-2">
                                {[5, 4, 3, 2, 1].map((rating) => (
                                    <div key={rating} className="flex items-center gap-3">
                                        <div className="flex items-center gap-1 w-20">
                                            <span className="text-sm font-medium">{rating}</span>
                                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                        </div>
                                        <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                                            <div
                                                className="bg-yellow-400 h-full transition-all"
                                                style={{ width: `${ratingPercentages[rating]}%` }}
                                            />
                                        </div>
                                        <span className="text-sm text-gray-600 w-12 text-right">
                                            {Math.round(ratingPercentages[rating])}%
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Write Review Button */}
                    <div className="mb-6">
                        <p className="text-gray-700 mb-3">Please review this product</p>
                        <Button variant="outline" className="border-[#6D182F] text-[#6D182F] hover:bg-[#6D182F] hover:text-white">
                            Write a review
                        </Button>
                    </div>

                    {/* Reviews List */}
                    {reviews.data.length > 0 ? (
                        <>
                            <div className="flex items-center justify-between mb-4">
                                <p className="text-sm text-gray-600">
                                    {reviews.from}-{reviews.to} of {reviews.total} reviews
                                </p>
                                <select
                                    defaultValue="latest"
                                    onChange={(e) => {
                                        router.get(`/products/${product.slug}`, { review_sort: e.target.value }, {
                                            preserveState: false,
                                            preserveScroll: true,
                                        });
                                    }}
                                    className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#6D182F]"
                                >
                                    <option value="latest">Latest</option>
                                    <option value="top">Top reviews</option>
                                </select>
                            </div>

                            <div className="space-y-6">
                                {reviews.data.map((review) => (
                                    <div key={review.id} className="border-b pb-6 last:border-b-0">
                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 rounded-full bg-[#6D182F] flex items-center justify-center text-white font-semibold">
                                                {review.user?.name?.charAt(0).toUpperCase() || 'U'}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="font-semibold text-gray-900">
                                                        {review.user?.name || 'Anonymous'}
                                                    </span>
                                                    <StarRating rating={review.rating} size="sm" />
                                                </div>
                                                {review.review && (
                                                    <p className="text-gray-600 leading-relaxed">{review.review}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Pagination */}
                            {reviews.last_page > 1 && (
                                <div className="mt-8">
                                    <Pagination
                                        links={reviews.links}
                                        from={reviews.from}
                                        to={reviews.to}
                                        total={reviews.total}
                                        perPage={reviews.per_page}
                                        currentPath={`/products/${product.slug}`}
                                    />
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-gray-600 mb-4">No reviews yet. Be the first to review this product!</p>
                            <Button variant="outline" className="border-[#6D182F] text-[#6D182F] hover:bg-[#6D182F] hover:text-white">
                                Write a review
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}

