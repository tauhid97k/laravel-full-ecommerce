import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { home, logout } from '@/routes';
import { Link, usePage, router } from '@inertiajs/react';
import { Phone, Search, UserCircle, ShoppingCart, LayoutDashboard, User, Package, MapPin, CreditCard, Bell, HelpCircle, LogOut, Menu, X, Loader2 } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { useEffect, useState, useRef, useCallback } from 'react';
import { type SharedData } from '@/types';
import type { CmsData } from '@/types/cms';

interface SearchSuggestion {
    id: number;
    name: string;
    slug: string;
    price: string;
    discounted_price: string | null;
    image: string | null;
}

interface PublicHeaderProps {
    onCartClick?: () => void;
}

export function PublicHeader({ onCartClick }: PublicHeaderProps) {
    const [cartCount, setCartCount] = useState(0);
    const [isSticky, setIsSticky] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchSuggestions, setSearchSuggestions] = useState<SearchSuggestion[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);
    const mobileSearchRef = useRef<HTMLDivElement>(null);
    const { auth, cms } = usePage<SharedData & { cms?: CmsData }>().props;
    const user = auth?.user;

    // Debounced search suggestions
    const fetchSuggestions = useCallback(async (query: string) => {
        if (query.length < 3) {
            setSearchSuggestions([]);
            return;
        }

        setIsSearching(true);
        try {
            const response = await fetch(`/api/search-suggestions?q=${encodeURIComponent(query)}`);
            const data = await response.json();
            setSearchSuggestions(data);
        } catch (error) {
            console.error('Search error:', error);
            setSearchSuggestions([]);
        } finally {
            setIsSearching(false);
        }
    }, []);

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchSuggestions(searchQuery);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery, fetchSuggestions]);

    // Close suggestions when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
            if (mobileSearchRef.current && !mobileSearchRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            setShowSuggestions(false);
            router.visit(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
        }
    };

    const handleSuggestionClick = (slug: string) => {
        setShowSuggestions(false);
        setSearchQuery('');
        router.visit(`/products/${slug}`);
    };

    // Get contact info from CMS or use defaults
    const contactPhone = cms?.settings?.contact_phone || '+254 700 004499';
    const contactWhatsapp = cms?.settings?.contact_whatsapp || '0700004499';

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
                <div className="flex items-center justify-between gap-2 py-3 md:gap-4 md:py-4">
                    {/* Logo Section */}
                    <Link
                        href={home()}
                        className="flex flex-shrink-0 items-center gap-3"
                    >
                        <img
                            src="/images/logo.png"
                            alt="Logo"
                            className="h-auto w-16 md:w-20"
                        />
                    </Link>

                    {/* Contact Info */}
                    <a href={`tel:${contactPhone.replace(/\s/g, '')}`} className="hidden flex-shrink-0 items-center gap-2 lg:flex hover:opacity-80 transition-opacity">
                        <div className="flex items-center gap-2 rounded-full border-2 border-white bg-[#A8B870] p-2">
                            <Phone className="h-4 w-4 text-white lg:h-5 lg:w-5" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xs text-white">Call Us</span>
                            <span className="text-xs font-bold text-white lg:text-sm">
                                {contactPhone}
                            </span>
                        </div>
                    </a>

                    {/* Search Bar - Desktop */}
                    <div className="mx-2 hidden max-w-2xl flex-1 lg:flex lg:mx-4" ref={searchRef}>
                        <form onSubmit={handleSearch} className="relative w-full">
                            <Input
                                type="text"
                                placeholder="Search by wine, spirits, beers, mixer..."
                                className="w-full rounded-full border-white bg-white pr-12 text-sm"
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setShowSuggestions(true);
                                }}
                                onFocus={() => setShowSuggestions(true)}
                            />
                            <Button
                                type="submit"
                                className="absolute top-1/2 right-2 size-6 -translate-y-1/2 rounded-full bg-primary hover:bg-[#D8B0C0]/90"
                                size="sm"
                            >
                                {isSearching ? (
                                    <Loader2 className="h-4 w-4 text-white animate-spin" />
                                ) : (
                                    <Search className="h-4 w-4 text-white" />
                                )}
                            </Button>

                            {/* Search Suggestions Dropdown */}
                            {showSuggestions && searchSuggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border z-50 max-h-96 overflow-y-auto">
                                    {searchSuggestions.map((suggestion) => (
                                        <button
                                            key={suggestion.id}
                                            type="button"
                                            onClick={() => handleSuggestionClick(suggestion.slug)}
                                            className="flex items-center gap-3 w-full p-3 hover:bg-gray-50 transition-colors border-b last:border-b-0"
                                        >
                                            <div className="w-12 h-12 flex-shrink-0 bg-gray-100 rounded overflow-hidden">
                                                {suggestion.image ? (
                                                    <img
                                                        src={suggestion.image}
                                                        alt={suggestion.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                        <Package className="h-6 w-6" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1 text-left">
                                                <p className="font-medium text-gray-900 text-sm line-clamp-1">{suggestion.name}</p>
                                                <div className="flex items-center gap-2">
                                                    {suggestion.discounted_price ? (
                                                        <>
                                                            <span className="text-[#6D182F] font-semibold text-sm">{suggestion.discounted_price}</span>
                                                            <span className="text-gray-400 line-through text-xs">{suggestion.price}</span>
                                                        </>
                                                    ) : (
                                                        <span className="text-[#6D182F] font-semibold text-sm">{suggestion.price}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                    <Link
                                        href={`/shop?q=${encodeURIComponent(searchQuery)}`}
                                        className="block p-3 text-center text-sm text-[#6D182F] font-medium hover:bg-gray-50 transition-colors"
                                        onClick={() => setShowSuggestions(false)}
                                    >
                                        View all results for "{searchQuery}"
                                    </Link>
                                </div>
                            )}
                        </form>
                    </div>

                    {/* Right Icons */}
                    <div className="flex flex-shrink-0 items-center gap-1 md:gap-3">
                        {/* Mobile Search Toggle */}
                        <button
                            onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
                            className="flex lg:hidden items-center justify-center p-2"
                            aria-label="Toggle search"
                        >
                            <Search className="h-6 w-6 text-white" />
                        </button>

                        {/* WhatsApp */}
                        <a
                            href={`https://wa.me/${contactWhatsapp.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hidden items-center gap-2 lg:flex hover:opacity-80 transition-opacity"
                        >
                            <div className="flex items-center gap-2 rounded-full p-2">
                                <FaWhatsapp className="size-6 lg:size-8 text-green-600" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xs text-white">
                                    WhatsApp
                                </span>
                                <span className="text-xs font-semibold text-white lg:text-sm">
                                    {contactWhatsapp}
                                </span>
                            </div>
                        </a>

                        {/* User Icon / Dropdown - Show if authenticated */}
                        {user ? (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className="flex items-center justify-center cursor-pointer focus:outline-none">
                                        <Avatar className="size-6 md:size-10 border-2 border-white cursor-pointer hover:opacity-80 transition-opacity">
                                            <AvatarImage src={user.avatar} alt={user.name} />
                                            <AvatarFallback className="bg-[#6D182F] text-white text-sm font-semibold">
                                                {user.name?.charAt(0)?.toUpperCase() || 'U'}
                                            </AvatarFallback>
                                        </Avatar>
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuLabel>
                                        <div className="flex flex-col space-y-1">
                                            <p className="text-sm font-medium leading-none">{user.name}</p>
                                            <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <Link href="/user/dashboard" className="cursor-pointer">
                                            <LayoutDashboard className="mr-2 h-4 w-4" />
                                            Dashboard
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/user/profile" className="cursor-pointer">
                                            <User className="mr-2 h-4 w-4" />
                                            My Profile
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/user/orders" className="cursor-pointer">
                                            <Package className="mr-2 h-4 w-4" />
                                            Orders
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/user/addresses" className="cursor-pointer">
                                            <MapPin className="mr-2 h-4 w-4" />
                                            Addresses
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/user/payments" className="cursor-pointer">
                                            <CreditCard className="mr-2 h-4 w-4" />
                                            Payments
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/user/notifications" className="cursor-pointer">
                                            <Bell className="mr-2 h-4 w-4" />
                                            Notifications
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/user/support" className="cursor-pointer">
                                            <HelpCircle className="mr-2 h-4 w-4" />
                                            Support
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <Link href={logout()} method="post" as="button" className="cursor-pointer w-full">
                                            <LogOut className="mr-2 h-4 w-4" />
                                            Log out
                                        </Link>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : (
                            <Link href="/login">
                                <UserCircle className="size-6 md:size-8 text-white" />
                            </Link>
                        )}

                        {/* Shopping Cart */}
                        <button
                            onClick={onCartClick}
                            className="relative flex size-10 md:size-12 items-center justify-center cursor-pointer"
                        >
                            <ShoppingCart className="size-6 md:size-8 text-white" />
                            {cartCount > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full text-xs bg-primary font-bold text-white">
                                    {cartCount > 99 ? '99+' : cartCount}
                                </span>
                            )}
                        </button>

                        {/* Mobile Menu Toggle */}
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="flex lg:hidden items-center justify-center p-2"
                            aria-label="Toggle menu"
                        >
                            {mobileMenuOpen ? (
                                <X className="h-6 w-6 text-white" />
                            ) : (
                                <Menu className="h-6 w-6 text-white" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Mobile Search Bar */}
                {mobileSearchOpen && (
                    <div className="pb-3 lg:hidden" ref={mobileSearchRef}>
                        <form onSubmit={handleSearch} className="relative w-full">
                            <Input
                                type="text"
                                placeholder="Search wines, spirits, beers..."
                                className="w-full rounded-full border-white bg-white pr-12 text-sm"
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setShowSuggestions(true);
                                }}
                                onFocus={() => setShowSuggestions(true)}
                            />
                            <Button
                                type="submit"
                                className="absolute top-1/2 right-2 size-6 -translate-y-1/2 rounded-full bg-primary hover:bg-[#D8B0C0]/90"
                                size="sm"
                            >
                                {isSearching ? (
                                    <Loader2 className="h-4 w-4 text-white animate-spin" />
                                ) : (
                                    <Search className="h-4 w-4 text-white" />
                                )}
                            </Button>

                            {/* Mobile Search Suggestions */}
                            {showSuggestions && searchSuggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border z-50 max-h-80 overflow-y-auto">
                                    {searchSuggestions.map((suggestion) => (
                                        <button
                                            key={suggestion.id}
                                            type="button"
                                            onClick={() => handleSuggestionClick(suggestion.slug)}
                                            className="flex items-center gap-3 w-full p-3 hover:bg-gray-50 transition-colors border-b last:border-b-0"
                                        >
                                            <div className="w-10 h-10 flex-shrink-0 bg-gray-100 rounded overflow-hidden">
                                                {suggestion.image ? (
                                                    <img
                                                        src={suggestion.image}
                                                        alt={suggestion.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                        <Package className="h-5 w-5" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1 text-left">
                                                <p className="font-medium text-gray-900 text-sm line-clamp-1">{suggestion.name}</p>
                                                <span className="text-[#6D182F] font-semibold text-xs">
                                                    {suggestion.discounted_price || suggestion.price}
                                                </span>
                                            </div>
                                        </button>
                                    ))}
                                    <Link
                                        href={`/shop?q=${encodeURIComponent(searchQuery)}`}
                                        className="block p-3 text-center text-sm text-[#6D182F] font-medium hover:bg-gray-50"
                                        onClick={() => {
                                            setShowSuggestions(false);
                                            setMobileSearchOpen(false);
                                        }}
                                    >
                                        View all results
                                    </Link>
                                </div>
                            )}
                        </form>
                    </div>
                )}

                {/* Desktop Navigation Links */}
                <nav className="hidden lg:flex scrollbar-hide justify-center items-center gap-4 overflow-x-auto border-t border-[#6D182F]/30 py-4 md:gap-6 lg:gap-8">
                    <Link href="/shop" className="text-sm md:text-base font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Shop</Link>
                    <Link href="/wines" className="text-sm md:text-base font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Wine</Link>
                    <Link href="/wine-lounge" className="text-sm md:text-base font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Wine Lounge</Link>
                    <Link href="/spirits-beers" className="text-sm md:text-base font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Spirits & Beers</Link>
                    <Link href="/mixers" className="text-sm md:text-base font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Mixers</Link>
                    <Link href="/gifting" className="text-sm md:text-base font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Gifting</Link>
                    <Link href="/tastings" className="text-sm md:text-base font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Tastings</Link>
                    <Link href="/exclusive-offers" className="text-sm md:text-base font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Exclusive Offers</Link>
                    <Link href="/events" className="text-sm md:text-base font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Events</Link>
                    <Link href="/blogs" className="text-sm md:text-base font-bold whitespace-nowrap text-white transition-colors hover:text-[#6D182F]">Blog</Link>
                </nav>

            </div>

            {/* Mobile Menu Overlay */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-300 ease-in-out"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-hidden="true"
                />
            )}

            {/* Mobile Navigation Drawer */}
            <nav
                className={`fixed left-0 top-0 h-full w-[80vw] sm:w-[320px] bg-[#B4BB6B] shadow-2xl z-50 lg:hidden transform transition-transform duration-300 ease-in-out ${
                    mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="flex flex-col h-full">
                    {/* Drawer Header */}
                    <div className="flex items-center justify-between p-4 border-b border-[#6D182F]/30">
                        <img
                            src="/images/logo.png"
                            alt="Logo"
                            className="h-auto w-16"
                        />
                        <button
                            onClick={() => setMobileMenuOpen(false)}
                            className="p-2 hover:bg-[#6D182F]/10 rounded-full transition-colors"
                            aria-label="Close menu"
                        >
                            <X className="h-6 w-6 text-white" />
                        </button>
                    </div>

                    {/* Menu Items */}
                    <div className="flex-1 overflow-y-auto py-4">
                        <div className="flex flex-col space-y-1 px-2">
                            <Link
                                href="/shop"
                                className="text-base font-bold text-white transition-colors hover:bg-[#6D182F]/10 px-4 py-3 rounded-md"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Shop
                            </Link>
                            <Link
                                href="/wines"
                                className="text-base font-bold text-white transition-colors hover:bg-[#6D182F]/10 px-4 py-3 rounded-md"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Wine
                            </Link>
                            <Link
                                href="/wine-lounge"
                                className="text-base font-bold text-white transition-colors hover:bg-[#6D182F]/10 px-4 py-3 rounded-md"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Wine Lounge
                            </Link>
                            <Link
                                href="/spirits-beers"
                                className="text-base font-bold text-white transition-colors hover:bg-[#6D182F]/10 px-4 py-3 rounded-md"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Spirits & Beers
                            </Link>
                            <Link
                                href="/mixers"
                                className="text-base font-bold text-white transition-colors hover:bg-[#6D182F]/10 px-4 py-3 rounded-md"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Mixers
                            </Link>
                            <Link
                                href="/gifting"
                                className="text-base font-bold text-white transition-colors hover:bg-[#6D182F]/10 px-4 py-3 rounded-md"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Gifting
                            </Link>
                            <Link
                                href="/tastings"
                                className="text-base font-bold text-white transition-colors hover:bg-[#6D182F]/10 px-4 py-3 rounded-md"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Tastings
                            </Link>
                            <Link
                                href="/exclusive-offers"
                                className="text-base font-bold text-white transition-colors hover:bg-[#6D182F]/10 px-4 py-3 rounded-md"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Exclusive Offers
                            </Link>
                            <Link
                                href="/events"
                                className="text-base font-bold text-white transition-colors hover:bg-[#6D182F]/10 px-4 py-3 rounded-md"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Events
                            </Link>
                            <Link
                                href="/blogs"
                                className="text-base font-bold text-white transition-colors hover:bg-[#6D182F]/10 px-4 py-3 rounded-md"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Blog
                            </Link>
                        </div>

                        {/* Mobile Contact Info */}
                        <div className="border-t border-[#6D182F]/30 mt-4 pt-4 px-2">
                            <div className="space-y-3">
                                <a href={`tel:${contactPhone.replace(/\s/g, '')}`} className="flex items-center gap-3 px-4 py-2 hover:bg-[#6D182F]/10 rounded-md transition-colors">
                                    <Phone className="h-5 w-5 text-white" />
                                    <div className="flex flex-col">
                                        <span className="text-xs text-white/80">Call Us</span>
                                        <span className="text-sm font-semibold text-white">
                                            {contactPhone}
                                        </span>
                                    </div>
                                </a>
                                <a
                                    href={`https://wa.me/${contactWhatsapp.replace(/[^0-9]/g, '')}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-3 px-4 py-2 hover:bg-[#6D182F]/10 rounded-md transition-colors"
                                >
                                    <FaWhatsapp className="size-5 text-green-600" />
                                    <div className="flex flex-col">
                                        <span className="text-xs text-white/80">WhatsApp</span>
                                        <span className="text-sm font-semibold text-white">
                                            {contactWhatsapp}
                                        </span>
                                    </div>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
        </header>
    );
}
