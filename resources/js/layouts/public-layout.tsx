import { PublicHeader } from '@/components/public-header';
import { PublicFooter } from '@/components/public-footer';
import { CartDrawer } from '@/components/cart-drawer';
import { type PropsWithChildren, useState, useEffect } from 'react';
import { router } from '@inertiajs/react';

interface CartData {
    items: Array<{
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
    }>;
    formatted_subtotal: string;
    formatted_total: string;
}

export default function PublicLayout({ children }: PropsWithChildren) {
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [cartData, setCartData] = useState<CartData | null>(null);

    const fetchCartData = async () => {
        try {
            const response = await fetch('/cart', {
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Accept': 'application/json',
                },
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.cart) {
                    setCartData({
                        items: data.cart.items || [],
                        formatted_subtotal: data.cart.formatted_subtotal || 'KShs 0.00',
                        formatted_total: data.cart.formatted_total || 'KShs 0.00',
                    });
                }
            }
        } catch (error) {
            console.error('Failed to fetch cart data:', error);
        }
    };

    useEffect(() => {
        if (isCartOpen) {
            fetchCartData();
        }
    }, [isCartOpen]);

    // Listen for cart updates
    useEffect(() => {
        const handleCartUpdate = () => {
            if (isCartOpen) {
                fetchCartData();
            }
        };

        window.addEventListener('cart-updated', handleCartUpdate);
        return () => {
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
        <div className="min-h-screen flex flex-col">
            <PublicHeader onCartClick={() => setIsCartOpen(true)} />
            {isHeaderSticky && <div className="h-[120px] md:h-[140px]" />}
            <main className="flex-1">{children}</main>
            <PublicFooter />
            <CartDrawer
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                cartItems={cartData?.items}
                cartSubtotal={cartData?.formatted_subtotal}
                cartTotal={cartData?.formatted_total}
            />
        </div>
    );
}

