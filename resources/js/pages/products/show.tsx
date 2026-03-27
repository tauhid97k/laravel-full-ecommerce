import { ProductCard } from '@/components/frontend/common/product-card';
import { SEOHead } from '@/components/seo-head';
import { Button } from '@/components/ui/button';
import Pagination from '@/components/ui/pagination';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import PublicLayout from '@/layouts/public-layout';
import { type SharedData } from '@/types';
import { type Product, type ProductReview } from '@/types/models';
import { router, usePage } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    Heart,
    Loader2,
    Minus,
    Plus,
    ShoppingCart,
    Star,
    X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

interface SEOData {
    title: string;
    description?: string;
    keywords?: string;
    canonical?: string;
    ogImage?: string;
    ogType?: 'website' | 'article' | 'product' | 'event';
}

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
    seo?: SEOData;
}

function StarRating({
    rating,
    size = 'md',
}: {
    rating: number;
    size?: 'sm' | 'md' | 'lg';
}) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    const starSize =
        size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-6 w-6' : 'h-4 w-4';

    return (
        <div className="flex items-center gap-0.5">
            {[...Array(fullStars)].map((_, i) => (
                <Star
                    key={i}
                    className={`${starSize} fill-yellow-400 text-yellow-400`}
                />
            ))}
            {hasHalfStar && (
                <div className="relative">
                    <Star className={`${starSize} text-gray-300`} />
                    <Star
                        className={`${starSize} absolute top-0 left-0 overflow-hidden fill-yellow-400 text-yellow-400`}
                        style={{ width: '50%' }}
                    />
                </div>
            )}
            {[...Array(emptyStars)].map((_, i) => (
                <Star key={i} className={`${starSize} text-gray-300`} />
            ))}
        </div>
    );
}

export default function ProductShow({
    product,
    relatedProducts,
    reviews,
    seo,
}: Props) {
    const { auth } = usePage<SharedData>().props;
    const [quantity, setQuantity] = useState(1);
    const [isAdding, setIsAdding] = useState(false);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const relatedProductsRef = useRef<HTMLDivElement>(null);

    // Image gallery state
    const allImages = [
        product.featured_image_url,
        ...(product.image_urls || []),
    ].filter(Boolean) as string[];
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
    const [isHovering, setIsHovering] = useState(false);

    // Review form state
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [reviewRating, setReviewRating] = useState(0);
    const [reviewText, setReviewText] = useState('');
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);
    const [hoverRating, setHoverRating] = useState(0);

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
                    Accept: 'application/json',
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
                    .then((res) => res.json())
                    .then((data) => {
                        window.dispatchEvent(
                            new CustomEvent('cart-updated', {
                                detail: { count: data.count },
                            }),
                        );
                    })
                    .catch(() => {});

                setQuantity(1);
            } else {
                toast.error(data.message || 'Failed to add product to cart');
            }
        } catch {
            toast.error('Failed to add product to cart. Please try again.');
        } finally {
            setIsAdding(false);
        }
    };

    const scrollRelatedProducts = (direction: 'left' | 'right') => {
        if (!relatedProductsRef.current) return;
        const scrollAmount = 400;
        const currentScroll = relatedProductsRef.current.scrollLeft;
        const newScroll =
            direction === 'left'
                ? currentScroll - scrollAmount
                : currentScroll + scrollAmount;
        relatedProductsRef.current.scrollTo({
            left: newScroll,
            behavior: 'smooth',
        });
    };

    const handleWriteReviewClick = () => {
        if (!auth?.user) {
            toast.error('Please login to write a review');
            router.visit('/login');
            return;
        }
        setShowReviewForm(true);
    };

    const handleSubmitReview = async () => {
        if (reviewRating === 0) {
            toast.error('Please select a rating');
            return;
        }

        setIsSubmittingReview(true);

        try {
            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content');

            const response = await fetch(
                `/api/products/${product.id}/reviews`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                        'X-CSRF-TOKEN': csrfToken || '',
                        Accept: 'application/json',
                    },
                    body: JSON.stringify({
                        rating: reviewRating,
                        review: reviewText || null,
                    }),
                },
            );

            const data = await response.json();

            if (response.ok && data.success) {
                toast.success(data.message || 'Review submitted successfully!');
                setShowReviewForm(false);
                setReviewRating(0);
                setReviewText('');
                // Refresh the page to show the new review
                router.reload();
            } else {
                toast.error(data.message || 'Failed to submit review');
            }
        } catch {
            toast.error('Failed to submit review. Please try again.');
        } finally {
            setIsSubmittingReview(false);
        }
    };

    // const origin = product.categories?.[0]?.name || 'California';
    // const wineType =
    //     product.categories?.find((cat) => {
    //         const name = cat.name.toLowerCase();
    //         return (
    //             name.includes('red') ||
    //             name.includes('white') ||
    //             name.includes('rosé') ||
    //             name.includes('rose')
    //         );
    //     })?.name || 'Red Wine';

    // Get rating distribution
    const ratingDistribution = product.rating_distribution || {};
    const totalReviews = product.review_count || 0;
    const averageRating = product.average_rating || 0;

    // Calculate percentages for each rating
    const ratingPercentages: Record<number, number> = {};
    for (let i = 5; i >= 1; i--) {
        const count = ratingDistribution[i] || 0;
        ratingPercentages[i] =
            totalReviews > 0 ? (count / totalReviews) * 100 : 0;
    }

    return (
        <PublicLayout>
            <SEOHead
                title={seo?.title || product.name}
                description={seo?.description}
                keywords={seo?.keywords}
                canonical={seo?.canonical}
                ogImage={
                    seo?.ogImage || product.featured_image_url || undefined
                }
                ogType="product"
            />

            <div className="container mx-auto px-4 py-8">
                {/* Product Header Section */}
                <div className="mb-12 grid grid-cols-1 gap-8 lg:grid-cols-7">
                    {/* Product Image Gallery */}
                    <div className="col-span-3 flex flex-col gap-4">
                        {/* Main Image with Zoom */}
                        <div className="flex items-center justify-center p-4">
                            {allImages.length > 0 ? (
                                <div
                                    className="relative w-full max-w-md cursor-crosshair overflow-hidden rounded-2xl"
                                    onMouseEnter={() => setIsHovering(true)}
                                    onMouseLeave={() => setIsHovering(false)}
                                    onMouseMove={(e) => {
                                        const rect =
                                            e.currentTarget.getBoundingClientRect();
                                        const x =
                                            ((e.clientX - rect.left) /
                                                rect.width) *
                                            100;
                                        const y =
                                            ((e.clientY - rect.top) /
                                                rect.height) *
                                            100;
                                        setZoomPosition({ x, y });
                                    }}
                                >
                                    <img
                                        src={allImages[selectedImageIndex]}
                                        alt={product.name}
                                        className="h-auto max-h-[400px] w-full rounded-2xl object-contain transition-transform duration-200"
                                        style={{
                                            transform: isHovering
                                                ? 'scale(2)'
                                                : 'scale(1)',
                                            transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                                        }}
                                    />
                                </div>
                            ) : (
                                <div className="flex h-96 w-full items-center justify-center rounded-lg bg-gray-100">
                                    <span className="text-gray-400">
                                        No Image
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Thumbnail Slider */}
                        {allImages.length > 1 && (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() =>
                                        setSelectedImageIndex((prev) =>
                                            prev > 0
                                                ? prev - 1
                                                : allImages.length - 1,
                                        )
                                    }
                                    className="flex-shrink-0 rounded-full bg-gray-100 p-2 transition-colors hover:bg-gray-200"
                                >
                                    <ChevronLeft className="h-5 w-5 text-gray-600" />
                                </button>
                                <div className="scrollbar-hide flex flex-1 justify-center gap-2 overflow-x-auto py-2">
                                    {allImages.map((image, index) => (
                                        <button
                                            key={index}
                                            onClick={() =>
                                                setSelectedImageIndex(index)
                                            }
                                            className={`h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                                                selectedImageIndex === index
                                                    ? 'border-[#6D182F] ring-2 ring-[#6D182F]/20'
                                                    : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                        >
                                            <img
                                                src={image}
                                                alt={`${product.name} ${index + 1}`}
                                                className="h-full w-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                                <button
                                    onClick={() =>
                                        setSelectedImageIndex((prev) =>
                                            prev < allImages.length - 1
                                                ? prev + 1
                                                : 0,
                                        )
                                    }
                                    className="flex-shrink-0 rounded-full bg-gray-100 p-2 transition-colors hover:bg-gray-200"
                                >
                                    <ChevronRight className="h-5 w-5 text-gray-600" />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Product Info */}
                    <div className="col-span-4 space-y-6">
                        <div>
                            <h1 className="mb-3 text-2xl font-semibold text-[#262329] md:text-3xl">
                                {product.name}
                            </h1>

                            {/* Rating */}
                            <div className="mb-4 flex items-center gap-2">
                                <StarRating rating={averageRating} size="md" />
                                <span className="text-sm text-gray-600">
                                    ({totalReviews}{' '}
                                    {totalReviews === 1 ? 'review' : 'reviews'})
                                </span>
                            </div>

                            {/* Price */}
                            <div className="mb-4">
                                <span className="text-3xl font-bold text-[#A42062]">
                                    {product.formatted_discounted_price ||
                                        product.formatted_price ||
                                        'KShs 0.00'}
                                </span>
                                {product.formatted_discounted_price &&
                                    product.formatted_price && (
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
                            <p className="mb-6 leading-relaxed text-gray-600">
                                {product.description
                                    ? product.description
                                          .replace(/<[^>]*>/g, '')
                                          .substring(0, 200) + '...'
                                    : 'A premium wine selection from our collection.'}
                            </p>
                        </div>

                        {/* Quantity and Add to Cart */}
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 rounded-full border border-gray-300 bg-white">
                                <button
                                    onClick={handleDecrease}
                                    disabled={quantity <= 1}
                                    className="px-2 py-3.5 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Minus className="h-4 w-4" />
                                </button>
                                <span className="w-12 text-center font-medium">
                                    {quantity}
                                </span>
                                <button
                                    onClick={handleIncrease}
                                    className="px-2 py-3.5 transition-colors hover:bg-gray-100"
                                >
                                    <Plus className="h-4 w-4" />
                                </button>
                            </div>

                            <Button
                                onClick={handleAddToCart}
                                disabled={
                                    isAdding ||
                                    !product.stock_count ||
                                    product.stock_count === 0
                                }
                                className="max-w-[220px] flex-1 rounded-full bg-[#6D182F] py-6 text-lg font-semibold text-white hover:bg-[#5a1426] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <ShoppingCart className="mr-2 h-5 w-5" />
                                {isAdding ? 'Adding...' : 'Add to Cart'}
                            </Button>

                            <Button
                                variant="outline"
                                size="icon"
                                onClick={() => setIsWishlisted(!isWishlisted)}
                                className={`h-12 w-12 rounded-full ${isWishlisted ? 'text-red-500' : ''}`}
                            >
                                <Heart
                                    className={`h-5 w-5 ${isWishlisted ? 'fill-current' : ''}`}
                                />
                            </Button>
                        </div>

                        {/* Specification */}
                        {/* <div className="border-t pt-6">
                            <h3 className="font-semibold text-gray-900 mb-4">Specification</h3>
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
                        </div> */}

                        {/* Description */}
                        <div className="border-t pt-6">
                            <h3 className="mb-4 font-semibold text-gray-900">
                                Description
                            </h3>
                            {product.description ? (
                                <div
                                    className="prose max-w-none text-sm leading-relaxed text-gray-600"
                                    dangerouslySetInnerHTML={{
                                        __html: product.description,
                                    }}
                                />
                            ) : (
                                <p className="text-sm text-gray-500">
                                    No description available.
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* More Information Tabs */}
                {product.attributes && product.attributes.length > 0 && (
                    <div className="mb-12 rounded-xl border !bg-white/80 shadow">
                        <Tabs
                            defaultValue={`attr-${product.attributes[0]?.id}`}
                            className="w-full p-3"
                        >
                            <TabsList className="h-auto w-full justify-start rounded-none border-b-2 border-primary bg-white p-0">
                                {product.attributes.map((attr) => (
                                    <TabsTrigger
                                        key={attr.id}
                                        value={`attr-${attr.id}`}
                                        className="max-w-[200px] rounded-none border-b-2 border-transparent px-6 py-3 data-[state=active]:bg-primary data-[state=active]:text-white"
                                    >
                                        {attr.title}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                            {product.attributes.map((attr) => (
                                <TabsContent
                                    key={attr.id}
                                    value={`attr-${attr.id}`}
                                    className="pt-2 pb-5"
                                >
                                    <div
                                        className="prose max-w-none leading-relaxed text-gray-600"
                                        dangerouslySetInnerHTML={{
                                            __html: attr.content,
                                        }}
                                    />
                                </TabsContent>
                            ))}
                        </Tabs>
                    </div>
                )}

                {/* Related Products Section */}
                {relatedProducts.length > 0 && (
                    <div className="mb-12">
                        <h2 className="mb-6 text-center text-2xl font-bold text-gray-900 md:mb-10 md:text-[50px]">
                            Related Products
                        </h2>
                        <div className="relative">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => scrollRelatedProducts('left')}
                                className="absolute top-1/2 left-0 z-10 hidden h-12 w-12 -translate-x-6 -translate-y-1/2 rounded-full border border-gray-200 bg-white/80 shadow-lg hover:bg-white lg:flex"
                            >
                                <ChevronLeft className="h-6 w-6 text-gray-400" />
                            </Button>

                            <div
                                ref={relatedProductsRef}
                                className="scrollbar-hide flex gap-6 overflow-x-auto scroll-smooth pb-4"
                                style={{
                                    scrollbarWidth: 'none',
                                    msOverflowStyle: 'none',
                                }}
                            >
                                {relatedProducts.map((relatedProduct) => (
                                    <div
                                        key={relatedProduct.id}
                                        className="w-[280px] flex-shrink-0 md:w-[320px]"
                                    >
                                        <ProductCard product={relatedProduct} />
                                    </div>
                                ))}
                            </div>

                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => scrollRelatedProducts('right')}
                                className="absolute top-1/2 right-0 z-10 hidden h-12 w-12 translate-x-6 -translate-y-1/2 rounded-full border border-gray-200 bg-white/80 shadow-lg hover:bg-white lg:flex"
                            >
                                <ChevronRight className="h-6 w-6 text-[#6D182F]" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* Customer Reviews Section */}
                <div className="mb-12 rounded-2xl bg-white p-8">
                    <h2 className="mb-6 text-2xl font-bold text-gray-900 md:text-[50px]">
                        Customer Reviews
                    </h2>

                    {/* Overall Rating Summary */}
                    <div className="mb-8 rounded-lg bg-gray-50 p-6">
                        <div className="flex flex-col items-center gap-8 md:flex-row md:items-start">
                            <div className="text-center">
                                <div className="mb-2 text-5xl font-bold text-gray-900">
                                    {averageRating.toFixed(1)}
                                </div>
                                <StarRating rating={averageRating} size="lg" />
                                <p className="mt-2 text-sm text-gray-600">
                                    based on {totalReviews}{' '}
                                    {totalReviews === 1 ? 'rating' : 'ratings'}
                                </p>
                            </div>

                            {/* Rating Distribution */}
                            <div className="flex-1 space-y-2">
                                {[5, 4, 3, 2, 1].map((rating) => (
                                    <div
                                        key={rating}
                                        className="flex items-center gap-3"
                                    >
                                        <div className="flex w-20 items-center gap-1">
                                            <span className="text-sm font-medium">
                                                {rating}
                                            </span>
                                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                        </div>
                                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
                                            <div
                                                className="h-full bg-yellow-400 transition-all"
                                                style={{
                                                    width: `${ratingPercentages[rating]}%`,
                                                }}
                                            />
                                        </div>
                                        <span className="w-12 text-right text-sm text-gray-600">
                                            {Math.round(
                                                ratingPercentages[rating],
                                            )}
                                            %
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Write Review Section */}
                    <div className="mb-6">
                        {!showReviewForm ? (
                            <div>
                                <p className="mb-3 text-gray-700">
                                    Please review this product
                                </p>
                                <Button
                                    variant="outline"
                                    className="border-[#6D182F] text-[#6D182F] hover:bg-[#6D182F] hover:text-white"
                                    onClick={handleWriteReviewClick}
                                >
                                    Write a review
                                </Button>
                            </div>
                        ) : (
                            <div className="rounded-lg border bg-gray-50 p-6">
                                <div className="mb-4 flex items-center justify-between">
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        Write Your Review
                                    </h3>
                                    <button
                                        onClick={() => {
                                            setShowReviewForm(false);
                                            setReviewRating(0);
                                            setReviewText('');
                                        }}
                                        className="text-gray-400 hover:text-gray-600"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>

                                {/* Star Rating Selector */}
                                <div className="mb-4">
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Your Rating{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <div className="flex items-center gap-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() =>
                                                    setReviewRating(star)
                                                }
                                                onMouseEnter={() =>
                                                    setHoverRating(star)
                                                }
                                                onMouseLeave={() =>
                                                    setHoverRating(0)
                                                }
                                                className="p-1 transition-transform hover:scale-110"
                                            >
                                                <Star
                                                    className={`h-8 w-8 ${
                                                        star <=
                                                        (hoverRating ||
                                                            reviewRating)
                                                            ? 'fill-yellow-400 text-yellow-400'
                                                            : 'text-gray-300'
                                                    }`}
                                                />
                                            </button>
                                        ))}
                                        {reviewRating > 0 && (
                                            <span className="ml-2 text-sm text-gray-600">
                                                {reviewRating === 1 && 'Poor'}
                                                {reviewRating === 2 && 'Fair'}
                                                {reviewRating === 3 && 'Good'}
                                                {reviewRating === 4 &&
                                                    'Very Good'}
                                                {reviewRating === 5 &&
                                                    'Excellent'}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Review Text */}
                                <div className="mb-4">
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Your Review (Optional)
                                    </label>
                                    <Textarea
                                        value={reviewText}
                                        onChange={(e) =>
                                            setReviewText(e.target.value)
                                        }
                                        placeholder="Share your experience with this product..."
                                        rows={4}
                                        className="w-full"
                                    />
                                </div>

                                {/* Submit Button */}
                                <div className="flex items-center gap-3">
                                    <Button
                                        onClick={handleSubmitReview}
                                        disabled={
                                            isSubmittingReview ||
                                            reviewRating === 0
                                        }
                                        className="bg-[#6D182F] text-white hover:bg-[#6D182F]/90"
                                    >
                                        {isSubmittingReview ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Submitting...
                                            </>
                                        ) : (
                                            'Submit Review'
                                        )}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setShowReviewForm(false);
                                            setReviewRating(0);
                                            setReviewText('');
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Reviews List */}
                    {reviews.data.length > 0 ? (
                        <>
                            <div className="mb-4 flex items-center justify-between">
                                <p className="text-sm text-gray-600">
                                    {reviews.from}-{reviews.to} of{' '}
                                    {reviews.total} reviews
                                </p>
                                <select
                                    defaultValue="latest"
                                    onChange={(e) => {
                                        router.get(
                                            `/products/${product.slug}`,
                                            { review_sort: e.target.value },
                                            {
                                                preserveState: false,
                                                preserveScroll: true,
                                            },
                                        );
                                    }}
                                    className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#6D182F] focus:outline-none"
                                >
                                    <option value="latest">Latest</option>
                                    <option value="top">Top reviews</option>
                                </select>
                            </div>

                            <div className="space-y-6">
                                {reviews.data.map((review) => (
                                    <div
                                        key={review.id}
                                        className="border-b pb-6 last:border-b-0"
                                    >
                                        <div className="flex items-start gap-4">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#6D182F] font-semibold text-white">
                                                {review.user?.name
                                                    ?.charAt(0)
                                                    .toUpperCase() || 'U'}
                                            </div>
                                            <div className="flex-1">
                                                <div className="mb-2 flex items-center gap-2">
                                                    <span className="font-semibold text-gray-900">
                                                        {review.user?.name ||
                                                            'Anonymous'}
                                                    </span>
                                                    <StarRating
                                                        rating={review.rating}
                                                        size="sm"
                                                    />
                                                </div>
                                                {review.review && (
                                                    <p className="leading-relaxed text-gray-600">
                                                        {review.review}
                                                    </p>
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
                        <div className="py-12 text-center">
                            <p className="mb-4 text-gray-600">
                                No reviews yet. Be the first to review this
                                product!
                            </p>
                            <Button
                                variant="outline"
                                className="border-[#6D182F] text-[#6D182F] hover:bg-[#6D182F] hover:text-white"
                                onClick={handleWriteReviewClick}
                            >
                                Write a review
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}
