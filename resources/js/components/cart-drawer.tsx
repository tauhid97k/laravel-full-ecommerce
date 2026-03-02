import { useState, useEffect, useRef } from 'react';
import { Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { X, ShoppingCart, Minus, Plus, Trash2, Calendar, MapPin, Clock, Gift } from 'lucide-react';
import { toast } from 'sonner';

interface CartItem {
    id: number | string;
    product_id: number | null;
    event_id: number | null;
    gift_card_product_id?: number | null;
    quantity: number;
    unit_price: number;
    formatted_unit_price: string;
    total: number;
    formatted_total: string;
    type: 'product' | 'event' | 'gift_card';
    name?: string;
    is_gift?: boolean;
    recipient_email?: string | null;
    featured_image_url?: string | null;
    product: {
        id: number;
        name: string;
        slug: string;
        formatted_price: string;
        featured_image_url: string | null;
        stock_count: number;
    } | null;
    event: {
        id: number;
        title: string;
        slug: string;
        formatted_price_per_ticket: string;
        event_date: string;
        start_time: string;
        end_time: string;
        location: string;
        venue: string | null;
        available_tickets: number | null;
        featured_image_url: string | null;
    } | null;
}

interface CartDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    cartItems?: CartItem[];
    giftCardItems?: CartItem[];
    cartSubtotal?: string;
    cartTotal?: string;
}

export function CartDrawer({ isOpen, onClose, cartItems = [], giftCardItems = [], cartTotal = 'KShs 0.00' }: CartDrawerProps) {
    const [items, setItems] = useState<CartItem[]>(cartItems);
    const [giftCards, setGiftCards] = useState<CartItem[]>(giftCardItems);
    const [isUpdating, setIsUpdating] = useState<Record<string | number, boolean>>({});
    const prevCartItemsRef = useRef<string>('');
    const prevGiftCardsRef = useRef<string>('');

    useEffect(() => {
        // Only update if cartItems actually changed (compare by serializing)
        const currentSerialized = JSON.stringify(cartItems.map(item => ({
            id: item.id,
            quantity: item.quantity,
            product_id: item.product_id,
            event_id: item.event_id,
        })));

        if (prevCartItemsRef.current !== currentSerialized) {
            prevCartItemsRef.current = currentSerialized;
            setItems(cartItems);
        }
    }, [cartItems]);

    useEffect(() => {
        // Only update if giftCardItems actually changed
        const currentSerialized = JSON.stringify(giftCardItems.map(item => ({
            id: item.id,
            quantity: item.quantity,
        })));

        if (prevGiftCardsRef.current !== currentSerialized) {
            prevGiftCardsRef.current = currentSerialized;
            setGiftCards(giftCardItems);
        }
    }, [giftCardItems]);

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
        } catch {
            toast.error('Failed to update cart. Please try again.');
        } finally {
            setIsUpdating(prev => ({ ...prev, [itemId]: false }));
        }
    };

    const removeGiftCard = async (index: number) => {
        const itemKey = `gc_${index}`;
        setIsUpdating(prev => ({ ...prev, [itemKey]: true }));

        try {
            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content');

            const response = await fetch(`/gifting/cart/${index}`, {
                method: 'DELETE',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken || '',
                    'Accept': 'application/json',
                },
            });

            if (response.ok) {
                setGiftCards(prev => prev.filter((_, i) => i !== index));
                toast.success('Gift card removed from cart');
                window.dispatchEvent(new CustomEvent('cart-updated', { detail: {} }));
            } else {
                toast.error('Failed to remove gift card');
            }
        } catch {
            toast.error('Failed to remove gift card. Please try again.');
        } finally {
            setIsUpdating(prev => ({ ...prev, [itemKey]: false }));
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

                toast.success('Item removed from cart');

                // Reload cart data
                router.reload({ only: ['cart'] });
            } else {
                toast.error(data.message || 'Failed to remove item');
            }
        } catch {
            toast.error('Failed to remove item. Please try again.');
        } finally {
            setIsUpdating(prev => ({ ...prev, [itemId]: false }));
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const formatTime = (timeString: string) => {
        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 ease-in-out ${
                    isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Drawer */}
            <div
                className={`fixed right-0 top-0 h-full w-[90vw] sm:w-[450px] md:max-w-md bg-white shadow-2xl z-50 flex flex-col transform transition-transform duration-300 ease-in-out ${
                    isOpen ? 'translate-x-0' : 'translate-x-full'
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
                    {(items.length > 0 || giftCards.length > 0) ? (
                        <div className="space-y-4">
                            {items.map((item) => (
                                <div key={item.id} className="flex gap-4 pb-4 border-b last:border-b-0">
                                    {/* Product Item */}
                                    {item.type === 'product' && item.product && (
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

                                    {/* Gift Card Item */}
                                    {item.type === 'gift_card' && (
                                        <>
                                            <div className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-gradient-to-br from-[#6D182F] via-[#A42062] to-[#B4BB6B] flex items-center justify-center">
                                                {item.featured_image_url ? (
                                                    <img
                                                        src={item.featured_image_url}
                                                        alt={item.name || 'Gift Card'}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <Gift className="h-8 w-8 text-white" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-semibold text-gray-900 truncate">
                                                    {item.name}
                                                </h3>
                                                {item.is_gift && item.recipient_email && (
                                                    <p className="text-xs text-[#A42062] mt-0.5">
                                                        🎁 Gift for: {item.recipient_email}
                                                    </p>
                                                )}
                                                <p className="text-sm text-gray-600 mt-1">
                                                    {item.formatted_unit_price}
                                                </p>
                                                <div className="flex items-center justify-between mt-2">
                                                    <span className="text-sm text-gray-600">Qty: {item.quantity}</span>
                                                    <p className="text-sm font-semibold text-gray-900">
                                                        {item.formatted_total}
                                                    </p>
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    {/* Event Item */}
                                    {item.type === 'event' && item.event && (
                                        <>
                                            <Link
                                                href={`/events/${item.event.slug}`}
                                                onClick={onClose}
                                                className="flex-shrink-0"
                                            >
                                                <img
                                                    src={item.event.featured_image_url || '/images/placeholder.png'}
                                                    alt={item.event.title}
                                                    className="w-20 h-20 object-cover rounded"
                                                />
                                            </Link>
                                            <div className="flex-1 min-w-0">
                                                <Link
                                                    href={`/events/${item.event.slug}`}
                                                    onClick={onClose}
                                                    className="block"
                                                >
                                                    <h3 className="font-semibold text-gray-900 truncate hover:text-[#6D182F]">
                                                        {item.event.title}
                                                    </h3>
                                                </Link>
                                                <div className="text-xs text-gray-600 mt-1 space-y-1">
                                                    <div className="flex items-center gap-1">
                                                        <Calendar className="h-3 w-3" />
                                                        <span>{formatDate(item.event.event_date)}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Clock className="h-3 w-3" />
                                                        <span>{formatTime(item.event.start_time)} - {formatTime(item.event.end_time)}</span>
                                                    </div>
                                                    {item.event.venue && (
                                                        <div className="flex items-center gap-1">
                                                            <MapPin className="h-3 w-3" />
                                                            <span>{item.event.venue}</span>
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-600 mt-1">
                                                    {item.event.formatted_price_per_ticket} per ticket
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
                                                            disabled={isUpdating[item.id] || (item.event.available_tickets !== null && item.quantity >= item.event.available_tickets)}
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
                            {/* Gift Card Items */}
                            {giftCards.map((item, index) => (
                                <div key={`gc_${index}`} className="flex gap-4 pb-4 border-b last:border-b-0">
                                    <div className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-gradient-to-br from-[#6D182F] via-[#A42062] to-[#B4BB6B] flex items-center justify-center">
                                        {item.featured_image_url ? (
                                            <img
                                                src={item.featured_image_url}
                                                alt={item.name || 'Gift Card'}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <Gift className="h-8 w-8 text-white" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-gray-900 truncate">
                                            {item.name}
                                        </h3>
                                        {item.is_gift && item.recipient_email && (
                                            <p className="text-xs text-[#A42062] mt-0.5">
                                                🎁 Gift for: {item.recipient_email}
                                            </p>
                                        )}
                                        <p className="text-sm text-gray-600 mt-1">
                                            {item.formatted_unit_price}
                                        </p>
                                        <div className="flex items-center gap-4 mt-3">
                                            <span className="text-sm text-gray-600">Qty: {item.quantity}</span>
                                            <button
                                                onClick={() => removeGiftCard(index)}
                                                disabled={isUpdating[`gc_${index}`]}
                                                className="text-red-600 hover:text-red-700 disabled:opacity-50"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                        <p className="text-sm font-semibold text-gray-900 mt-2">
                                            {item.formatted_total}
                                        </p>
                                    </div>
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
                {(items.length > 0 || giftCards.length > 0) && (
                    <div className="border-t p-4 space-y-4 bg-gray-50">
                        <div className="flex justify-between text-lg font-semibold">
                            <span>Total:</span>
                            <span>{cartTotal}</span>
                        </div>
                        <Button
                            asChild
                            className="w-full bg-[#6D182F] hover:bg-[#5a1426] text-white py-6 text-lg font-semibold"
                        >
                            <Link href="/checkout" onClick={onClose}>
                                Proceed to Checkout
                            </Link>
                        </Button>
                        <div className="flex gap-2">
                            <Button
                                asChild
                                variant="outline"
                                className="flex-1 border-[#6D182F] text-[#6D182F] hover:bg-[#6D182F] hover:text-white"
                            >
                                <Link href="/cart" onClick={onClose}>
                                    View Cart
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-100"
                            >
                                <Link href="/shop" onClick={onClose}>
                                    Continue Shopping
                                </Link>
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
