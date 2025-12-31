import { useState, useEffect } from 'react';
import { Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/product-card';
import { X, ShoppingCart, Minus, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { type Product } from '@/types/models';

interface CartItem {
    id: number;
    product_id: number;
    quantity: number;
    unit_price: number;
    formatted_unit_price: string;
    total: number;
    formatted_total: string;
    product: {
        id: number;
        name: string;
        slug: string;
        formatted_price: string;
        featured_image_url: string | null;
        stock_count: number;
    } | null;
}

interface CartDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    cartItems?: CartItem[];
    cartSubtotal?: string;
    cartTotal?: string;
}

export function CartDrawer({ isOpen, onClose, cartItems = [], cartSubtotal = 'KShs 0.00', cartTotal = 'KShs 0.00' }: CartDrawerProps) {
    const [items, setItems] = useState<CartItem[]>(cartItems);
    const [isUpdating, setIsUpdating] = useState<Record<number, boolean>>({});

    useEffect(() => {
        setItems(cartItems);
    }, [cartItems]);

    const updateQuantity = async (itemId: number, newQuantity: number) => {
        if (newQuantity < 1) {
            removeItem(itemId);
            return;
        }

        setIsUpdating(prev => ({ ...prev, [itemId]: true }));

        try {
            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content');

            const response = await fetch(`/cart/${itemId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken || '',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ quantity: newQuantity }),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                // Update local state
                setItems(prev => prev.map(item => 
                    item.id === itemId 
                        ? { ...item, quantity: newQuantity, formatted_total: data.item.formatted_total }
                        : item
                ));

                // Refresh cart count
                fetch('/cart/count')
                    .then(res => res.json())
                    .then(data => {
                        window.dispatchEvent(new CustomEvent('cart-updated', { detail: { count: data.count } }));
                    })
                    .catch(() => {});

                // Reload cart data
                router.reload({ only: ['cart'] });
            } else {
                toast.error(data.message || 'Failed to update cart');
            }
        } catch (error) {
            toast.error('Failed to update cart. Please try again.');
        } finally {
            setIsUpdating(prev => ({ ...prev, [itemId]: false }));
        }
    };

    const removeItem = async (itemId: number) => {
        setIsUpdating(prev => ({ ...prev, [itemId]: true }));

        try {
            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content');

            const response = await fetch(`/cart/${itemId}`, {
                method: 'DELETE',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken || '',
                    'Accept': 'application/json',
                },
            });

            const data = await response.json();

            if (response.ok && data.success) {
                setItems(prev => prev.filter(item => item.id !== itemId));
                
                // Refresh cart count
                fetch('/cart/count')
                    .then(res => res.json())
                    .then(data => {
                        window.dispatchEvent(new CustomEvent('cart-updated', { detail: { count: data.count } }));
                    })
                    .catch(() => {});

                toast.success('Product removed from cart');
                
                // Reload cart data
                router.reload({ only: ['cart'] });
            } else {
                toast.error(data.message || 'Failed to remove item');
            }
        } catch (error) {
            toast.error('Failed to remove item. Please try again.');
        } finally {
            setIsUpdating(prev => ({ ...prev, [itemId]: false }));
        }
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 bg-black/50 z-40 transition-all duration-300 ease-in-out ${
                    isOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
                }`}
                onClick={onClose}
            />

            {/* Drawer */}
            <div
                className={`fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col transform transition-all duration-300 ease-in-out ${
                    isOpen ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 pointer-events-none'
                }`}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b">
                    <h2 className="text-xl font-bold text-gray-900">Shopping Cart</h2>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onClose}
                        className="h-8 w-8"
                    >
                        <X className="h-5 w-5" />
                    </Button>
                </div>

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-4">
                    {items.length > 0 ? (
                        <div className="space-y-4">
                            {items.map((item) => (
                                <div key={item.id} className="flex gap-4 pb-4 border-b last:border-b-0">
                                    {item.product && (
                                        <>
                                            <Link
                                                href={`/products/${item.product.slug}`}
                                                onClick={onClose}
                                                className="flex-shrink-0"
                                            >
                                                <img
                                                    src={item.product.featured_image_url || '/images/placeholder.png'}
                                                    alt={item.product.name}
                                                    className="w-20 h-20 object-cover rounded"
                                                />
                                            </Link>
                                            <div className="flex-1 min-w-0">
                                                <Link
                                                    href={`/products/${item.product.slug}`}
                                                    onClick={onClose}
                                                    className="block"
                                                >
                                                    <h3 className="font-semibold text-gray-900 truncate hover:text-[#6D182F]">
                                                        {item.product.name}
                                                    </h3>
                                                </Link>
                                                <p className="text-sm text-gray-600 mt-1">
                                                    {item.formatted_unit_price}
                                                </p>
                                                
                                                {/* Quantity Controls */}
                                                <div className="flex items-center gap-4 mt-3">
                                                    <div className="flex items-center gap-2 border border-gray-300 rounded-md">
                                                        <button
                                                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                            disabled={isUpdating[item.id]}
                                                            className="p-1.5 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                                        >
                                                            <Minus className="h-4 w-4" />
                                                        </button>
                                                        <span className="w-8 text-center text-sm font-medium">
                                                            {item.quantity}
                                                        </span>
                                                        <button
                                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                            disabled={isUpdating[item.id] || item.quantity >= (item.product?.stock_count || 0)}
                                                            className="p-1.5 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                                        >
                                                            <Plus className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                    
                                                    <button
                                                        onClick={() => removeItem(item.id)}
                                                        disabled={isUpdating[item.id]}
                                                        className="text-red-600 hover:text-red-700 disabled:opacity-50"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                                
                                                <p className="text-sm font-semibold text-gray-900 mt-2">
                                                    {item.formatted_total}
                                                </p>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                            <ShoppingCart className="h-16 w-16 text-gray-300 mb-4" />
                            <p className="text-gray-600 mb-4">Your cart is empty</p>
                            <Button
                                asChild
                                onClick={onClose}
                                className="bg-[#6D182F] hover:bg-[#5a1426] text-white"
                            >
                                <Link href="/shop">Continue Shopping</Link>
                            </Button>
                        </div>
                    )}
                </div>

                {/* Footer */}
                {items.length > 0 && (
                    <div className="border-t p-4 space-y-4 bg-gray-50">
                        <div className="flex justify-between text-lg font-semibold">
                            <span>Total:</span>
                            <span>{cartTotal}</span>
                        </div>
                        <Button
                            asChild
                            className="w-full bg-[#6D182F] hover:bg-[#5a1426] text-white py-6 text-lg"
                        >
                            <Link href="/cart" onClick={onClose}>
                                View Cart
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            className="w-full border-[#6D182F] text-[#6D182F] hover:bg-[#6D182F] hover:text-white"
                        >
                            <Link href="/shop" onClick={onClose}>
                                Continue Shopping
                            </Link>
                        </Button>
                    </div>
                )}
            </div>
        </>
    );
}

