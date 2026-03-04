import { Head, Link, router } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { ProductCard } from '@/components/frontend/common/product-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { type Product } from '@/types/models';
import { useState, useMemo, useEffect } from 'react';
import { Minus, Plus, Trash2, ChevronLeft, ChevronRight, Calendar, MapPin, Clock, Gift, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

// Delivery option interface (matching checkout page)
interface DeliveryOption {
    name: string;
    description: string;
    icon: string;
    fee: number;
    formatted_fee: string;
    free: boolean;
    available: boolean;
    message: string;
    free_threshold?: number;
    free_threshold_formatted?: string;
    bottle_limit?: number;
}

interface CartItem {
    id: number | string;
    product_id?: number | null;
    event_id?: number | null;
    gift_card_product_id?: number | null;
    quantity: number;
    unit_price: number;
    formatted_unit_price: string;
    total: number;
    formatted_total: string;
    type: 'product' | 'event' | 'gift_card';
    name?: string;
    formatted_amount?: string;
    is_gift?: boolean;
    recipient_email?: string | null;
    gift_message?: string | null;
    featured_image_url?: string | null;
    product: {
        id: number;
        name: string;
        slug: string;
        formatted_price: string;
        featured_image_url: string | null;
        stock_count: number;
        categories?: Array<{ id: number; name: string; slug: string }>;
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

interface CartProps {
    cart: {
        items: CartItem[];
        gift_card_items?: CartItem[];
        total_items: number;
        subtotal: number;
        subtotal_in_ksh: number;
        formatted_subtotal: string;
        shipping_charge: number;
        shipping_label: string;
        total: number;
        total_in_ksh: number;
        formatted_total: string;
    };
    topRatedProducts: Product[];
}

export default function Cart({ cart, topRatedProducts }: CartProps) {
    const [items, setItems] = useState<CartItem[]>(cart.items);
    const [giftCardItems, setGiftCardItems] = useState<CartItem[]>(cart.gift_card_items || []);
    const [selectedShipping, setSelectedShipping] = useState<string>('store_pickup');
    const [discountCode, setDiscountCode] = useState('');
    const [isUpdating, setIsUpdating] = useState<Record<string | number, boolean>>({});
    const [topRatedRef, setTopRatedRef] = useState<HTMLDivElement | null>(null);
    const [browsingHistoryRef, setBrowsingHistoryRef] = useState<HTMLDivElement | null>(null);

    // Delivery options state (matching checkout page)
    const [deliveryOptions, setDeliveryOptions] = useState<Record<string, DeliveryOption>>({});
    const [isLoadingDeliveryOptions, setIsLoadingDeliveryOptions] = useState(true);

    // Calculate subtotal in cents for API
    const subtotalInCents = useMemo(() => {
        const itemsTotal = items.reduce((sum, item) => sum + item.total, 0);
        const giftCardTotal = giftCardItems.reduce((sum, item) => sum + item.total, 0);
        return itemsTotal + giftCardTotal;
    }, [items, giftCardItems]);

    const totalItemCount = useMemo(() => {
        const itemsCount = items.reduce((sum, item) => sum + item.quantity, 0);
        const giftCardCount = giftCardItems.reduce((sum, item) => sum + item.quantity, 0);
        return itemsCount + giftCardCount;
    }, [items, giftCardItems]);

    // Fetch delivery options from API (same as checkout page)
    useEffect(() => {
        const fetchDeliveryOptions = async () => {
            try {
                setIsLoadingDeliveryOptions(true);
                const response = await fetch(`/api/delivery-options?order_total=${subtotalInCents}&item_count=${totalItemCount}`);
                const data = await response.json();
                setDeliveryOptions(data);
            } catch {
                console.error('Error fetching delivery options');
            } finally {
                setIsLoadingDeliveryOptions(false);
            }
        };

        fetchDeliveryOptions();
    }, [subtotalInCents, totalItemCount]);

    // Separate products and events
    const productItems = useMemo(() => items.filter(item => item.type === 'product'), [items]);
    const eventItems = useMemo(() => items.filter(item => item.type === 'event'), [items]);

    // Remove gift card from cart
    const removeGiftCard = async (index: number) => {
        try {
            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content');

            const response = await fetch(`/gifting/cart/${index}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken || '',
                    'Accept': 'application/json',
                },
            });

            if (response.ok) {
                setGiftCardItems(prev => prev.filter((_, i) => i !== index));
                toast.success('Gift card removed from cart');
                router.reload();
            } else {
                toast.error('Failed to remove gift card');
            }
        } catch {
            toast.error('Failed to remove gift card');
        }
    };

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
                setItems(prev => prev.map(item =>
                    item.id === itemId
                        ? { ...item, quantity: newQuantity, formatted_total: data.item.formatted_total }
                        : item
                ));

                // Reload page to get updated totals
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

                fetch('/cart/count')
                    .then(res => res.json())
                    .then(data => {
                        window.dispatchEvent(new CustomEvent('cart-updated', { detail: { count: data.count } }));
                    })
                    .catch(() => {});

                toast.success('Item removed from cart');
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

    const scrollCarousel = (ref: HTMLDivElement | null, direction: 'left' | 'right') => {
        if (!ref) return;
        const scrollAmount = 400;
        const currentScroll = ref.scrollLeft;
        const newScroll = direction === 'left' ? currentScroll - scrollAmount : currentScroll + scrollAmount;
        ref.scrollTo({ left: newScroll, behavior: 'smooth' });
    };

    const renderProductTable = () => (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Product</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Price</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900">Qty</th>
                            <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900">Subtotal</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {productItems.map((item) => (
                            <tr key={item.id}>
                                <td className="px-4 py-4">
                                    {item.product && (
                                        <div className="flex items-center gap-4">
                                            <Link
                                                href={`/products/${item.product.slug}`}
                                                className="flex-shrink-0"
                                            >
                                                <img
                                                    src={item.product.featured_image_url || '/images/placeholder.png'}
                                                    alt={item.product.name}
                                                    className="w-16 h-16 object-cover rounded"
                                                />
                                            </Link>
                                            <div>
                                                <Link
                                                    href={`/products/${item.product.slug}`}
                                                    className="font-medium text-gray-900 hover:text-[#6D182F]"
                                                >
                                                    {item.product.name}
                                                </Link>
                                            </div>
                                        </div>
                                    )}
                                </td>
                                <td className="px-4 py-4 text-gray-600">
                                    {item.formatted_unit_price}
                                </td>
                                <td className="px-4 py-4">
                                    <div className="flex items-center justify-center gap-2">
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
                                            className="text-red-600 hover:text-red-700 disabled:opacity-50 p-2"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </td>
                                <td className="px-4 py-4 text-right font-semibold text-gray-900">
                                    {item.formatted_total}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderEventTable = () => (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Event</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Price</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900">Tickets</th>
                            <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900">Subtotal</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {eventItems.map((item) => (
                            <tr key={item.id}>
                                <td className="px-4 py-4">
                                    {item.event && (
                                        <div className="flex items-center gap-4">
                                            <Link
                                                href={`/events/${item.event.slug}`}
                                                className="flex-shrink-0"
                                            >
                                                <img
                                                    src={item.event.featured_image_url || '/images/placeholder.png'}
                                                    alt={item.event.title}
                                                    className="w-16 h-16 object-cover rounded"
                                                />
                                            </Link>
                                            <div className="flex-1">
                                                <Link
                                                    href={`/events/${item.event.slug}`}
                                                    className="font-medium text-gray-900 hover:text-[#6D182F] block"
                                                >
                                                    {item.event.title}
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
                                            </div>
                                        </div>
                                    )}
                                </td>
                                <td className="px-4 py-4 text-gray-600">
                                    {item.formatted_unit_price}
                                </td>
                                <td className="px-4 py-4">
                                    <div className="flex items-center justify-center gap-2">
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
                                                disabled={isUpdating[item.id] || (item.event?.available_tickets !== null && item.quantity >= (item.event.available_tickets || 0))}
                                                className="p-1.5 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                            >
                                                <Plus className="h-4 w-4" />
                                            </button>
                                        </div>
                                        <button
                                            onClick={() => removeItem(item.id)}
                                            disabled={isUpdating[item.id]}
                                            className="text-red-600 hover:text-red-700 disabled:opacity-50 p-2"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </td>
                                <td className="px-4 py-4 text-right font-semibold text-gray-900">
                                    {item.formatted_total}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    return (
        <PublicLayout>
            <Head title="Shopping Cart" />

            <div className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Cart Items and Shipping */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Products Table */}
                        {productItems.length > 0 && (
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 mb-4">Products</h2>
                                {renderProductTable()}
                            </div>
                        )}

                        {/* Events Table */}
                        {eventItems.length > 0 && (
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 mb-4">Events</h2>
                                {renderEventTable()}
                            </div>
                        )}

                        {/* Gift Cards Table */}
                        {giftCardItems.length > 0 && (
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <Gift className="h-5 w-5 text-[#A42062]" />
                                    Gift Cards
                                </h2>
                                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                                    <table className="w-full">
                                        <thead className="bg-gray-50 border-b">
                                            <tr>
                                                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Gift Card</th>
                                                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Amount</th>
                                                <th className="text-center px-4 py-3 text-sm font-medium text-gray-600">Qty</th>
                                                <th className="text-right px-4 py-3 text-sm font-medium text-gray-600">Total</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {giftCardItems.map((item, index) => (
                                                <tr key={item.id}>
                                                    <td className="px-4 py-4">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-16 h-16 rounded-lg overflow-hidden bg-gradient-to-br from-[#6D182F] via-[#A42062] to-[#B4BB6B] flex items-center justify-center flex-shrink-0">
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
                                                            <div>
                                                                <h3 className="font-medium text-gray-900">{item.name}</h3>
                                                                {item.is_gift && (
                                                                    <p className="text-sm text-[#A42062]">
                                                                        🎁 Gift for: {item.recipient_email}
                                                                    </p>
                                                                )}
                                                                {item.gift_message && (
                                                                    <p className="text-xs text-gray-500 truncate max-w-xs">
                                                                        "{item.gift_message}"
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 text-gray-600">
                                                        {item.formatted_unit_price}
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <div className="flex items-center justify-center gap-2">
                                                            <span className="text-sm font-medium">{item.quantity}</span>
                                                            <button
                                                                onClick={() => removeGiftCard(index)}
                                                                className="text-red-600 hover:text-red-700 p-2"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 text-right font-semibold text-gray-900">
                                                        {item.formatted_total}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* Empty Cart Message */}
                        {items.length === 0 && giftCardItems.length === 0 && (
                            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                                <p className="text-gray-600 mb-4">Your cart is empty</p>
                                <Button
                                    asChild
                                    className="bg-[#6D182F] hover:bg-[#5a1426] text-white"
                                >
                                    <Link href="/shop">Continue Shopping</Link>
                                </Button>
                            </div>
                        )}

                        {/* Estimate Shipping Section */}
                        {items.length > 0 && (
                            <div className="bg-white rounded-lg border border-gray-200 p-6">
                                <h2 className="text-xl font-bold text-gray-900 mb-2">Estimate Shipping</h2>
                                <p className="text-sm text-gray-600 mb-4">
                                    Get an instant shipping quote before you place your order.
                                </p>

                                {isLoadingDeliveryOptions ? (
                                    <div className="flex items-center justify-center py-8">
                                        <Loader2 className="h-6 w-6 animate-spin text-[#6D182F]" />
                                        <span className="ml-2 text-gray-600">Loading delivery options...</span>
                                    </div>
                                ) : (
                                <div className="space-y-3">
                                    {/* Store Pickup */}
                                    {deliveryOptions.store_pickup?.available && (
                                    <label className="flex items-start gap-3 p-3 border border-gray-200 rounded-md cursor-pointer hover:bg-gray-50">
                                        <input
                                            type="radio"
                                            name="shipping"
                                            value="store_pickup"
                                            checked={selectedShipping === 'store_pickup'}
                                            onChange={(e) => setSelectedShipping(e.target.value)}
                                            className="mt-1"
                                        />
                                        <div className="flex-1">
                                            <span className="font-medium text-gray-900 block">
                                                {deliveryOptions.store_pickup.free ? 'FREE ' : ''}Store Pickup at KENRAIL Towers 10AM - 7PM
                                            </span>
                                            <span className="text-sm text-gray-600">
                                                {deliveryOptions.store_pickup.description}. You may also send your own rider.
                                            </span>
                                            {deliveryOptions.store_pickup.message && (
                                                <span className="mt-1 block text-sm font-semibold text-green-600">
                                                    {deliveryOptions.store_pickup.message}
                                                </span>
                                            )}
                                        </div>
                                    </label>
                                    )}

                                    {/* Nairobi Flat Rate */}
                                    {deliveryOptions.nairobi?.available && (
                                    <label className="flex items-start gap-3 p-3 border border-gray-200 rounded-md cursor-pointer hover:bg-gray-50">
                                        <input
                                            type="radio"
                                            name="shipping"
                                            value="flat_rate"
                                            checked={selectedShipping === 'flat_rate'}
                                            onChange={(e) => setSelectedShipping(e.target.value)}
                                            className="mt-1"
                                        />
                                        <div className="flex-1">
                                            <span className="font-medium text-gray-900 block">
                                                {deliveryOptions.nairobi.free ? 'FREE Delivery' : deliveryOptions.nairobi.formatted_fee} - {deliveryOptions.nairobi.name}
                                            </span>
                                            <span className="text-sm text-gray-600">
                                                {deliveryOptions.nairobi.description}
                                                {deliveryOptions.nairobi.free_threshold_formatted && !deliveryOptions.nairobi.free && (
                                                    <> (Free for orders above {deliveryOptions.nairobi.free_threshold_formatted})</>
                                                )}
                                            </span>
                                            {deliveryOptions.nairobi.message && (
                                                <span className="mt-1 block text-sm font-semibold text-green-600">
                                                    {deliveryOptions.nairobi.message}
                                                </span>
                                            )}
                                        </div>
                                    </label>
                                    )}

                                    {/* Countrywide */}
                                    {deliveryOptions.countrywide?.available && (
                                    <label className="flex items-start gap-3 p-3 border border-gray-200 rounded-md cursor-pointer hover:bg-gray-50">
                                        <input
                                            type="radio"
                                            name="shipping"
                                            value="countrywide"
                                            checked={selectedShipping === 'countrywide'}
                                            onChange={(e) => setSelectedShipping(e.target.value)}
                                            className="mt-1"
                                        />
                                        <div className="flex-1">
                                            <span className="font-medium text-gray-900 block">
                                                {deliveryOptions.countrywide.formatted_fee} - {deliveryOptions.countrywide.name}
                                            </span>
                                            <span className="text-sm text-gray-600">
                                                {deliveryOptions.countrywide.description}
                                                {deliveryOptions.countrywide.bottle_limit && (
                                                    <> (Max {deliveryOptions.countrywide.bottle_limit} bottles)</>
                                                )}
                                            </span>
                                            {deliveryOptions.countrywide.message && (
                                                <span className="mt-1 block text-sm font-semibold text-blue-600">
                                                    {deliveryOptions.countrywide.message}
                                                </span>
                                            )}
                                        </div>
                                    </label>
                                    )}
                                </div>
                                )}

                                <p className="text-sm text-gray-600 mt-4">
                                    Shipping options will be updated during checkout.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Right Column - Cart Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-4">
                            <h2 className="text-xl font-bold text-gray-900 mb-4">Cart Summary</h2>

                            {/* Discount Code */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Gift card or discount code
                                </label>
                                <div className="flex gap-2">
                                    <Input
                                        type="text"
                                        value={discountCode}
                                        onChange={(e) => setDiscountCode(e.target.value)}
                                        placeholder="Enter code"
                                        className="flex-1"
                                    />
                                    <Button
                                        variant="outline"
                                        className="border-[#6D182F] text-[#6D182F] hover:bg-[#6D182F] hover:text-white"
                                    >
                                        Apply
                                    </Button>
                                </div>
                            </div>

                            {/* Summary Details */}
                            <div className="space-y-3 mb-6 pb-6 border-b">
                                <div className="flex justify-between text-gray-600">
                                    <span>Sub Total:</span>
                                    <span>{cart.formatted_subtotal}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Discount:</span>
                                    <span>KShs 0.00</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Shipping Charge:</span>
                                    <span>{cart.shipping_label}</span>
                                </div>
                            </div>

                            {/* Total */}
                            <div className="flex justify-between items-center mb-6">
                                <span className="text-xl font-bold text-gray-900">Total:</span>
                                <span className="text-xl font-bold text-[#6D182F]">{cart.formatted_total}</span>
                            </div>

                            {/* Checkout Button */}
                            <Button
                                asChild
                                className="w-full bg-[#6D182F] hover:bg-[#5a1426] text-white py-6 text-lg font-semibold"
                            >
                                <Link href="/checkout">Proceed to Checkout</Link>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Top Rated Products Section */}
                {topRatedProducts.length > 0 && (
                    <div className="mt-12">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Top Rated Products</h2>
                        <div className="relative">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => scrollCarousel(topRatedRef, 'left')}
                                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 -translate-x-6 hidden lg:flex"
                            >
                                <ChevronLeft className="h-6 w-6 text-gray-400" />
                            </Button>

                            <div
                                ref={setTopRatedRef}
                                className="flex gap-6 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
                                style={{
                                    scrollbarWidth: 'none',
                                    msOverflowStyle: 'none',
                                }}
                            >
                                {topRatedProducts.map((product) => (
                                    <div
                                        key={product.id}
                                        className="flex-shrink-0 w-[280px] md:w-[320px]"
                                    >
                                        <ProductCard product={product} />
                                    </div>
                                ))}
                            </div>

                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => scrollCarousel(topRatedRef, 'right')}
                                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 translate-x-6 hidden lg:flex"
                            >
                                <ChevronRight className="h-6 w-6 text-[#6D182F]" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* Your Browsing History Section */}
                {topRatedProducts.length > 0 && (
                    <div className="mt-12">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Your Browsing History</h2>
                        <div className="relative">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => scrollCarousel(browsingHistoryRef, 'left')}
                                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 -translate-x-6 hidden lg:flex"
                            >
                                <ChevronLeft className="h-6 w-6 text-gray-400" />
                            </Button>

                            <div
                                ref={setBrowsingHistoryRef}
                                className="flex gap-6 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
                                style={{
                                    scrollbarWidth: 'none',
                                    msOverflowStyle: 'none',
                                }}
                            >
                                {topRatedProducts.slice(0, 6).map((product) => (
                                    <div
                                        key={product.id}
                                        className="flex-shrink-0 w-[280px] md:w-[320px]"
                                    >
                                        <ProductCard product={product} />
                                    </div>
                                ))}
                            </div>

                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => scrollCarousel(browsingHistoryRef, 'right')}
                                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 translate-x-6 hidden lg:flex"
                            >
                                <ChevronRight className="h-6 w-6 text-[#6D182F]" />
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
