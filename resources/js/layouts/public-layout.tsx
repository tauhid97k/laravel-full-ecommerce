import { PublicHeader } from '@/components/frontend/common/public-header';
import { PublicFooter } from '@/components/frontend/common/public-footer';
import { CartDrawer } from '@/components/cart-drawer';
import { type PropsWithChildren, useState, useEffect } from 'react';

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

interface CartData {
    items: CartItem[];
    gift_card_items: CartItem[];
    formatted_subtotal: string;
    formatted_total: string;
}

export default function PublicLayout({ children }: PropsWithChildren) {
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [cartData, setCartData] = useState<CartData | null>(null);

    useEffect(() => {
        if (!isCartOpen) {
            return;
        }

        let isMounted = true;

        const fetchCartData = async () => {
            try {
                const response = await fetch('/cart', {
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        'Accept': 'application/json',
                    },
                });

                if (response.ok && isMounted) {
                    const data = await response.json();
                    if (data.cart) {
                        setCartData({
                            items: data.cart.items || [],
                            gift_card_items: data.cart.gift_card_items || [],
                            formatted_subtotal: data.cart.formatted_subtotal || 'KShs 0.00',
                            formatted_total: data.cart.formatted_total || 'KShs 0.00',
                        });
                    }
                }
            } catch (error) {
                if (isMounted) {
                    console.error('Failed to fetch cart data:', error);
                }
            }
        };

        fetchCartData();

        return () => {
            isMounted = false;
        };
    }, [isCartOpen]);

    // Listen for cart updates
    useEffect(() => {
        if (!isCartOpen) {
            return;
        }

        let isMounted = true;

        const handleCartUpdate = async () => {
            try {
                const response = await fetch('/cart', {
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        'Accept': 'application/json',
                    },
                });

                if (response.ok && isMounted) {
                    const data = await response.json();
                    if (data.cart) {
                        setCartData({
                            items: data.cart.items || [],
                            gift_card_items: data.cart.gift_card_items || [],
                            formatted_subtotal: data.cart.formatted_subtotal || 'KShs 0.00',
                            formatted_total: data.cart.formatted_total || 'KShs 0.00',
                        });
                    }
                }
            } catch (error) {
                if (isMounted) {
                    console.error('Failed to fetch cart data:', error);
                }
            }
        };

        window.addEventListener('cart-updated', handleCartUpdate);
        return () => {
            isMounted = false;
            window.removeEventListener('cart-updated', handleCartUpdate);
        };
    }, [isCartOpen]);

    const [isHeaderSticky, setIsHeaderSticky] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsHeaderSticky(window.scrollY > 200);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="min-h-screen flex flex-col bg-[#FCF9F4]">
            <PublicHeader onCartClick={() => setIsCartOpen(true)} />
            {isHeaderSticky && <div className="h-[120px] md:h-[140px]" />}
            <main className="flex-1">{children}</main>
            <PublicFooter />
            <CartDrawer
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                cartItems={cartData?.items}
                giftCardItems={cartData?.gift_card_items}
                cartSubtotal={cartData?.formatted_subtotal}
                cartTotal={cartData?.formatted_total}
            />
        </div>
    );
}

