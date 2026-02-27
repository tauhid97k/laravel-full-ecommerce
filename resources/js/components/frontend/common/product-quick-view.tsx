import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { type Product } from '@/types/models';
import { Check, Loader2, Minus, Plus, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { toast } from 'sonner';
import { NoImage } from '@/components/ui/no-image';

interface ProductQuickViewProps {
    product: Product | null;
    isOpen: boolean;
    onClose: () => void;
}

export function ProductQuickView({ product, isOpen, onClose }: ProductQuickViewProps) {
    const [quantity, setQuantity] = useState(1);
    const [isAdding, setIsAdding] = useState(false);
    const [isAdded, setIsAdded] = useState(false);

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

        if (isAdding || !product) return;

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

                // Refresh cart count in header
                fetch('/cart/count')
                    .then(res => res.json())
                    .then(data => {
                        window.dispatchEvent(new CustomEvent('cart-updated', { detail: { count: data.count } }));
                    })
                    .catch(() => {});

                // Reset quantity and show cart buttons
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

    if (!product) return null;

    // Get origin from categories (region categories)
    const regionCategories = ['california', 'washington', 'oregon', 'new york', 'virginia'];
    const origin = product.categories?.find(cat =>
        regionCategories.includes(cat.name.toLowerCase())
    )?.name || product.categories?.[0]?.name || 'California';

    // Get wine type from categories
    const wineTypeCategories = ['red wine', 'white wine', 'rosé', 'rose', 'sparkling', 'sweet wine'];
    const wineType = product.categories?.find(cat => {
        const name = cat.name.toLowerCase();
        return wineTypeCategories.some(type => name.includes(type));
    })?.name || 'Red Wine';

    // Calculate discount percentage
    const discountPercentage = product.discount_percentage ||
        (product.discount_type === 'percentage' && product.discount_value ? product.discount_value : null);

    return (
        <Dialog open={isOpen} onOpenChange={(open) => {
            if (!open) {
                setIsAdded(false);
                setQuantity(1);
            }
            onClose();
        }}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="sr-only">Quick View: {product.name}</DialogTitle>
                </DialogHeader>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Product Image */}
                    <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-100">
                        {product.featured_image_url ? (
                            <img
                                src={product.featured_image_url}
                                alt={product.name}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full items-center justify-center">
                                <NoImage className="h-24 w-24 text-gray-400" />
                            </div>
                        )}
                    </div>

                    {/* Product Details */}
                    <div className="space-y-4">
                        {/* Origin and Type */}
                        <div className="flex items-center gap-2 text-sm">
                            <span className="text-green-600 font-medium">{origin}</span>
                            <span className="text-gray-400">•</span>
                            <span className="text-red-600 font-medium">{wineType}</span>
                        </div>

                        {/* Product Name */}
                        <h2 className="text-2xl font-bold text-gray-900">{product.name}</h2>

                        {/* Price and Discount */}
                        <div className="flex items-center gap-3">
                            <span className="text-2xl font-semibold text-pink-600">
                                {product.formatted_discounted_price || product.formatted_price || 'KShs 0.00'}
                            </span>
                            {discountPercentage && (
                                <span className="text-sm font-medium text-gray-600">
                                    {discountPercentage}% Off
                                </span>
                            )}
                        </div>

                        {/* Description */}
                        {product.description && (
                            <div className="text-gray-700">
                                <p className="line-clamp-4">{product.description}</p>
                            </div>
                        )}

                        {/* Stock Status */}
                        <div className="text-sm">
                            {product.stock_count > 0 ? (
                                <span className="text-green-600 font-medium">In Stock ({product.stock_count} available)</span>
                            ) : (
                                <span className="text-red-600 font-medium">Out of Stock</span>
                            )}
                        </div>

                        {/* Quantity Selector and Add to Cart */}
                        <div className="flex items-center gap-3 pt-4">
                            {/* Quantity Selector */}
                            <div className="flex items-center border border-gray-300 rounded-md">
                                <button
                                    onClick={handleDecrease}
                                    disabled={quantity <= 1}
                                    className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                                        setQuantity(Math.min(Math.max(1, val), product.stock_count || 99));
                                    }}
                                    className="w-12 text-center text-sm font-medium border-0 focus:outline-none focus:ring-0"
                                />
                                <button
                                    onClick={handleIncrease}
                                    disabled={quantity >= (product.stock_count || 99)}
                                    className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <Plus className="h-4 w-4" />
                                </button>
                            </div>

                            {/* Add to Cart Button */}
                            <Button
                                onClick={handleAddToCart}
                                disabled={isAdding || isAdded || !product.stock_count || product.stock_count === 0}
                                className={`flex-1 font-semibold rounded-md disabled:cursor-not-allowed ${
                                    isAdded
                                        ? 'bg-green-600 hover:bg-green-700 text-white disabled:opacity-100'
                                        : 'bg-[#FFD862] hover:bg-[#CA943E] text-[#6D182F] disabled:opacity-50'
                                }`}
                            >
                                {isAdding ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Adding...
                                    </>
                                ) : isAdded ? (
                                    <>
                                        <Check className="h-4 w-4 mr-2" />
                                        Added to Cart
                                    </>
                                ) : (
                                    <>
                                        <ShoppingCart className="h-4 w-4 mr-2" />
                                        Add to Cart
                                    </>
                                )}
                            </Button>
                        </div>

                        {/* View Cart and Checkout Buttons - shown after adding to cart */}
                        {isAdded && (
                            <div className="flex gap-2 pt-2">
                                <Link href="/cart" className="flex-1">
                                    <Button variant="outline" className="w-full border-[#6D182F] text-[#6D182F] hover:bg-[#6D182F]/5">
                                        View Cart
                                    </Button>
                                </Link>
                                <Link href="/checkout" className="flex-1">
                                    <Button className="w-full bg-[#6D182F] hover:bg-[#5a1426] text-white">
                                        Checkout
                                    </Button>
                                </Link>
                            </div>
                        )}

                        {/* View Full Details Link */}
                        <Link href={`/products/${product.slug}`}>
                            <Button variant="outline" className="w-full">
                                View Full Details
                            </Button>
                        </Link>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

