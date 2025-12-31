import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { type Product } from '@/types/models';
import { Link } from '@inertiajs/react';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { NoImage } from '@/components/ui/no-image';
import { toast } from 'sonner';

interface ProductCardProps {
    product: Product;
    highlighted?: boolean;
    onCartUpdate?: (count: number) => void;
}

export function ProductCard({ product, highlighted = false, onCartUpdate }: ProductCardProps) {
    const [quantity, setQuantity] = useState(1);
    const [isAdding, setIsAdding] = useState(false);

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
                
                // Update cart count if callback provided
                if (onCartUpdate && data.cart_count !== undefined) {
                    onCartUpdate(data.cart_count);
                }

                // Refresh cart count in header
                fetch('/cart/count')
                    .then(res => res.json())
                    .then(data => {
                        // Dispatch custom event to update header
                        window.dispatchEvent(new CustomEvent('cart-updated', { detail: { count: data.count } }));
                    })
                    .catch(() => {});

                // Reset quantity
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

    // Get origin from categories (first category or default)
    const origin = product.categories?.[0]?.name || 'California';
    
    // Get wine type from categories or default
    const wineType = product.categories?.find(cat => {
        const name = cat.name.toLowerCase();
        return name.includes('red') || name.includes('white') || name.includes('rosé') || name.includes('rose');
    })?.name || 'Red Wine';

    // Calculate discount percentage
    const discountPercentage = product.discount_percentage || 
        (product.discount_type === 'percentage' && product.discount_value ? product.discount_value : null);

    return (
        <Card
            className={`relative overflow-hidden bg-white transition-all duration-300 ${
                highlighted
                    ? 'border-2 border-blue-500 shadow-lg'
                    : 'border border-gray-200 hover:shadow-md'
            }`}
        >
            <Link href={`/products/${product.slug}`} className="block">
                {/* Product Image */}
                <div className="relative h-64 w-full overflow-hidden bg-gray-100">
                    {product.featured_image_url ? (
                        <img
                            src={product.featured_image_url}
                            alt={product.name}
                            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center">
                            <NoImage className="h-24 w-24 text-gray-400" />
                        </div>
                    )}
                </div>
            </Link>

            {/* Product Details */}
            <div className="p-4 space-y-3">
                {/* Origin and Type */}
                <div className="flex items-center gap-2 text-sm">
                    <span className="text-[#6D182F] font-medium">{origin}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-[#6D182F] font-medium">{wineType}</span>
                </div>

                {/* Product Name */}
                <Link href={`/products/${product.slug}`}>
                    <h3 className="text-lg font-bold text-gray-900 line-clamp-2 hover:text-[#6D182F] transition-colors">
                        {product.name}
                    </h3>
                </Link>

                {/* Price and Discount */}
                <div className="flex items-center gap-2">
                    <span className="text-lg font-semibold text-gray-900">
                        {product.formatted_discounted_price || product.formatted_price || 'KShs 0.00'}
                    </span>
                    {discountPercentage && (
                        <span className="text-sm font-medium text-[#6D182F]">
                            {discountPercentage}% Off
                        </span>
                    )}
                </div>

                {/* Quantity Selector and Add to Cart */}
                <div className="flex items-center gap-2 pt-2">
                    {/* Quantity Selector */}
                    <div className="flex items-center gap-2 border border-gray-300 rounded-md">
                        <button
                            onClick={handleDecrease}
                            disabled={quantity <= 1}
                            className="p-1.5 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium">{quantity}</span>
                        <button
                            onClick={handleIncrease}
                            className="p-1.5 hover:bg-gray-100 transition-colors"
                        >
                            <Plus className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Add to Cart Button */}
                    <Button
                        onClick={handleAddToCart}
                        disabled={isAdding || !product.stock_count || product.stock_count === 0}
                        className="flex-1 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-semibold rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        {isAdding ? 'Adding...' : 'Add to Cart'}
                    </Button>
                </div>
            </div>
        </Card>
    );
}

