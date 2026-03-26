import { ProductQuickView } from '@/components/frontend/common/product-quick-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { NoImage } from '@/components/ui/no-image';
import { type Product } from '@/types/models';
import { Link } from '@inertiajs/react';
import { Check, Eye, Loader2, Minus, Plus, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface ProductCardProps {
    product: Product;
    highlighted?: boolean;
    onCartUpdate?: (count: number) => void;
}

export function ProductCard({
    product,
    highlighted = false,
    onCartUpdate,
}: ProductCardProps) {
    const [quantity, setQuantity] = useState(1);
    const [isAdding, setIsAdding] = useState(false);
    const [isAdded, setIsAdded] = useState(false);
    const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

    const handleDecrease = () => {
        if (quantity > 1) {
            setQuantity(quantity - 1);
        }
    };

    const handleIncrease = () => {
        setQuantity(quantity + 1);
    };

    const handleAddToCart = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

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

                // Update cart count if callback provided
                if (onCartUpdate && data.cart_count !== undefined) {
                    onCartUpdate(data.cart_count);
                }

                // Refresh cart count in header
                fetch('/cart/count')
                    .then((res) => res.json())
                    .then((data) => {
                        // Dispatch custom event to update header
                        window.dispatchEvent(
                            new CustomEvent('cart-updated', {
                                detail: { count: data.count },
                            }),
                        );
                    })
                    .catch(() => {});

                // Reset quantity and show added state
                setQuantity(1);
                setIsAdded(true);
            } else {
                toast.error(data.message || 'Failed to add product to cart');
            }
        } catch {
            toast.error('Failed to add product to cart. Please try again.');
        } finally {
            setIsAdding(false);
        }
    };

    // Get region name directly from product
    const regionName = product.region?.name || null;

    // Get first category name directly from product
    const categoryName = product.categories?.[0]?.name || null;

    // Calculate discount percentage
    const discountPercentage =
        product.discount_percentage ||
        (product.discount_type === 'percentage' && product.discount_value
            ? product.discount_value
            : null);

    return (
        <>
            <Card
                className={`relative overflow-hidden bg-white transition-all duration-300 ${
                    highlighted
                        ? 'border-2 border-blue-500 shadow-md'
                        : 'border border-gray-200 hover:shadow-md'
                }`}
            >
                {/* Product Image with Quick View */}
                <div className="group relative h-34 w-full overflow-hidden bg-gray-100 lg:h-68">
                    <Link href={`/products/${product.slug}`} className="block">
                        {product.featured_image_url ? (
                            <img
                                src={product.featured_image_url}
                                alt={product.name}
                                className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                            />
                        ) : (
                            <div className="flex h-full items-center justify-center">
                                <NoImage className="h-24 w-24 text-gray-400" />
                            </div>
                        )}
                    </Link>

                    {/* Quick View Button - appears on hover */}
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setIsQuickViewOpen(true);
                        }}
                        className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    >
                        <div className="flex items-center gap-2 rounded-full bg-[#A42062] px-6 py-3 font-semibold text-white shadow-lg hover:bg-[#6D182F]">
                            <Eye className="h-5 w-5" />
                            <span>Quick View</span>
                        </div>
                    </button>
                </div>

                {/* Product Details */}
                <div className="space-y-3 p-2 md:p-4">
                    {/* Region and Category */}
                    <div className="flex flex-col items-center justify-center gap-1 text-sm md:flex-row md:gap-2">
                        {regionName && (
                            <span className="font-medium text-[#B4BB6B]">
                                {regionName}
                            </span>
                        )}
                        {regionName && categoryName && (
                            <span className="hidden text-gray-400 md:inline-block">
                                •
                            </span>
                        )}
                        {categoryName && (
                            <span className="font-medium text-[#A42062]">
                                {categoryName}
                            </span>
                        )}
                    </div>

                    {/* Product Name */}
                    <Link href={`/products/${product.slug}`}>
                        <h3 className="line-clamp-2 h-10 text-center text-sm font-bold text-gray-900 transition-colors hover:text-[#6D182F] md:h-12 md:text-base">
                            {product.name}
                        </h3>
                    </Link>

                    {/* Price and Discount */}
                    <div className="flex items-center justify-center gap-2">
                        <span className="text-xs font-semibold text-[#A42062] md:text-lg">
                            {product.formatted_discounted_price ||
                                product.formatted_price ||
                                'KShs 0.00'}
                        </span>
                        {discountPercentage && (
                            <span className="text-xs font-medium text-gray-600 md:text-sm">
                                {discountPercentage}% Off
                            </span>
                        )}
                    </div>

                    {/* Quantity Selector and Add to Cart */}
                    <div className="flex items-center gap-2 md:pt-2">
                        {/* Quantity Selector */}
                        <div className="flex items-center overflow-hidden rounded-full border border-gray-300">
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleDecrease();
                                }}
                                disabled={quantity <= 1}
                                className="px-1.5 py-2 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Minus className="h-4 w-4" />
                            </button>
                            <input
                                type="number"
                                min="1"
                                max={product.stock_count || 99}
                                value={quantity}
                                onChange={(e) => {
                                    const val = parseInt(e.target.value) || 1;
                                    setQuantity(
                                        Math.min(
                                            Math.max(1, val),
                                            product.stock_count || 99,
                                        ),
                                    );
                                }}
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                }}
                                className="w-4 border-0 text-center text-sm font-medium focus:ring-0 focus:outline-none md:w-10"
                            />
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleIncrease();
                                }}
                                disabled={
                                    quantity >= (product.stock_count || 99)
                                }
                                className="px-1.5 py-2 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Plus className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Add to Cart Button */}
                        <Button
                            onClick={handleAddToCart}
                            disabled={
                                isAdding ||
                                isAdded ||
                                !product.stock_count ||
                                product.stock_count === 0
                            }
                            className={`flex-1 rounded-full text-sm font-bold disabled:cursor-not-allowed ${
                                isAdded
                                    ? 'bg-green-600 text-white hover:bg-green-700 disabled:opacity-100'
                                    : 'bg-[#FFD89B] text-[#6D182F] hover:bg-[#CA943E] disabled:opacity-50'
                            }`}
                        >
                            {isAdding ? (
                                <>
                                    <Loader2 className="size-3 animate-spin md:mr-0.5" />
                                    <span className="hidden text-xs md:inline-block md:text-sm">
                                        Adding...
                                    </span>
                                </>
                            ) : isAdded ? (
                                <>
                                    <Check className="size-3 md:mr-0.5" />
                                    <span className="hidden text-xs md:inline-block md:text-sm">
                                        Added
                                    </span>
                                </>
                            ) : (
                                <>
                                    <ShoppingCart className="size-3 md:mr-0.5" />
                                    <span className="hidden text-xs md:inline-block md:text-sm">
                                        Add to Cart
                                    </span>
                                </>
                            )}
                        </Button>
                    </div>

                    {/* View Cart and Checkout Buttons - shown after adding to cart */}
                    {isAdded && (
                        <div className="flex gap-2 pt-2">
                            <Link href="/cart" className="flex-1">
                                <Button
                                    variant="outline"
                                    className="w-full rounded-full border-[#6D182F] text-xs text-[#6D182F] hover:bg-[#6D182F]/5 md:text-sm"
                                >
                                    View Cart
                                </Button>
                            </Link>
                            <Link href="/checkout" className="flex-1">
                                <Button className="w-full rounded-full bg-[#6D182F] text-xs text-white hover:bg-[#5a1426] md:text-sm">
                                    Checkout
                                </Button>
                            </Link>
                        </div>
                    )}
                </div>
            </Card>

            {/* Quick View Modal */}
            <ProductQuickView
                product={product}
                isOpen={isQuickViewOpen}
                onClose={() => setIsQuickViewOpen(false)}
            />
        </>
    );
}
