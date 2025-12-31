import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { home, login } from '@/routes';
import { Link } from '@inertiajs/react';
import { Phone, Search, UserCircle, MessageCircle, ShoppingCart } from 'lucide-react';
import { useEffect, useState } from 'react';

interface PublicHeaderProps {
    onCartClick?: () => void;
}

export function PublicHeader({ onCartClick }: PublicHeaderProps) {
    const [cartCount, setCartCount] = useState(0);
    const [isSticky, setIsSticky] = useState(false);

    useEffect(() => {
        // Fetch initial cart count
        fetch('/cart/count')
            .then(res => res.json())
            .then(data => setCartCount(data.count || 0))
            .catch(() => {});

        // Listen for cart updates
        const handleCartUpdate = (event: CustomEvent) => {
            setCartCount(event.detail.count);
        };

        window.addEventListener('cart-updated', handleCartUpdate as EventListener);

        return () => {
            window.removeEventListener('cart-updated', handleCartUpdate as EventListener);
        };
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            const scrollY = window.scrollY;
            setIsSticky(scrollY > 200);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <header
            className={`border-b-2 border-[#6D182F] bg-[#B4BB6B] transition-all duration-300 ${
                isSticky
                    ? 'fixed top-0 left-0 right-0 z-50 shadow-lg'
                    : 'relative'
            }`}
        >
            <div className="container mx-auto px-4">
                {/* Top Section */}
                <div className="flex items-center justify-between gap-4 py-4">
                    {/* Logo Section */}
                    <Link
                        href={home()}
                        className="flex flex-shrink-0 items-center gap-3"
                    >
                        <img
                            src="/images/logo.png"
                            alt="Logo"
                            className="h-auto w-20"
                        />
                    </Link>

                    {/* Contact Info */}
                    <div className="hidden flex-shrink-0 items-center gap-3 md:flex">
                        <div className="flex items-center gap-2 rounded-full border-2 border-white bg-[#A8B870] p-2">
                            <Phone className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xs text-white">Call Us</span>
                            <span className="text-sm font-bold text-white">
                                (+254) 0700004499
                            </span>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="mx-2 hidden max-w-2xl flex-1 md:flex lg:mx-4">
                        <div className="relative w-full">
                            <Input
                                type="text"
                                placeholder="Search by wine, spirits, beers, mixer..."
                                className="w-full rounded-full border-white bg-white pr-12"
                            />
                            <Button
                                className="absolute top-1/2 right-2 size-6 -translate-y-1/2 rounded-full bg-primary hover:bg-[#D8B0C0]/90"
                                size="sm"
                            >
                                <Search className="h-4 w-4 text-white" />
                            </Button>
                        </div>
                    </div>

                    {/* Right Icons */}
                    <div className="flex flex-shrink-0 items-center gap-3">
                        {/* WhatsApp */}
                        <div className="hidden items-center gap-2 md:flex">
                            <div className="flex items-center gap-2 rounded-full p-2">
                                <MessageCircle className="size-8 text-green-600" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xs text-white">
                                    WhatsApp
                                </span>
                                <span className="text-sm font-semibold text-white">
                                    0700004499
                                </span>
                            </div>
                        </div>

                        {/* User Icon */}
                        <Link href={login()}>
                            <UserCircle className="size-8 text-white" />
                        </Link>

                        {/* Shopping Cart */}
                        <button
                            onClick={onCartClick}
                            className="relative flex size-12 items-center justify-center cursor-pointer"
                        >
                            <ShoppingCart className="size-8 text-white" />
                            {cartCount > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full text-xs bg-primary font-bold text-white">
                                    {cartCount > 99 ? '99+' : cartCount}
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                {/* Navigation Links */}
                <nav className="scrollbar-hide flex justify-center items-center gap-4 overflow-x-auto border-t border-[#6D182F]/30 py-3 md:gap-6">
                    <Link href="/shop" className="text-sm font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Shop</Link>
                    <Link href="#" className="text-sm font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Wine</Link>
                    <Link href="/wine-lounge" className="text-sm font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Wine Lounge</Link>
                    <Link href="#" className="text-sm font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Spirits & Beers</Link>
                    <Link href="#" className="text-sm font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Mixers</Link>
                    <Link href="/events" className="text-sm font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Events</Link>
                    <Link href="/blogs" className="text-sm font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Blog</Link>
                </nav>
            </div>
        </header>
    );
}
