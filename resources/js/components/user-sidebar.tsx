import { Link, usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import {
    LayoutDashboard,
    User,
    Package,
    MapPin,
    CreditCard,
    Bell,
    Settings,
    HelpCircle,
    Menu,
    Calendar,
    UtensilsCrossed,
    Gift
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';

const menuItems = [
    { href: '/user/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/user/profile', label: 'My Profile', icon: User },
    { href: '/user/orders', label: 'Orders', icon: Package },
    { href: '/user/gifting', label: 'Gift Cards', icon: Gift },
    { href: '/user/events', label: 'My Events', icon: Calendar },
    { href: '/user/reservations', label: 'My Reservation', icon: UtensilsCrossed },
    { href: '/user/addresses', label: 'Addresses', icon: MapPin },
    { href: '/user/payments', label: 'Payments', icon: CreditCard },
    { href: '/user/notifications', label: 'Notifications', icon: Bell },
    { href: '/user/notification-preferences', label: 'Notification Preferences', icon: Settings },
    { href: '/user/support', label: 'Support', icon: HelpCircle },
];

interface SidebarContentProps {
    currentUrl: string;
    onItemClick: () => void;
}

function SidebarContent({ currentUrl, onItemClick }: SidebarContentProps) {
    return (
        <>
            <h2 className="text-lg font-bold text-gray-900 mb-4 px-2">My Account</h2>
            <nav className="space-y-1">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentUrl === item.href || currentUrl.startsWith(item.href + '/');

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onItemClick}
                            className={cn(
                                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                                isActive
                                    ? 'bg-[#6D182F] text-white'
                                    : 'text-gray-700 hover:bg-gray-100'
                            )}
                        >
                            <Icon className="h-5 w-5" />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>
        </>
    );
}

export function UserSidebar() {
    const page = usePage<SharedData>();
    const currentUrl = page.url;
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="hidden md:block w-64 flex-shrink-0">
                <div className="bg-white rounded-lg border shadow-sm p-4 sticky top-8">
                    <SidebarContent currentUrl={currentUrl} onItemClick={() => {}} />
                </div>
            </aside>

            {/* Mobile Sidebar - Sheet/Drawer */}
            <div className="md:hidden mb-4">
                <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                    <SheetTrigger asChild>
                        <Button variant="outline" className="w-full justify-start">
                            <Menu className="mr-2 h-4 w-4" />
                            Menu
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-64">
                        <SheetHeader>
                            <SheetTitle>My Account</SheetTitle>
                        </SheetHeader>
                        <div className="mt-6">
                            <SidebarContent currentUrl={currentUrl} onItemClick={() => setIsMobileMenuOpen(false)} />
                        </div>
                    </SheetContent>
                </Sheet>
            </div>
        </>
    );
}

