import { Link, usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import {
    LayoutDashboard,
    User,
    Package,
    Heart,
    MapPin,
    CreditCard,
    Bell,
    HelpCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

const menuItems = [
    { href: '/user/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/user/profile', label: 'My Profile', icon: User },
    { href: '/user/orders', label: 'Orders', icon: Package },
    { href: '/user/wishlist', label: 'Wishlist', icon: Heart },
    { href: '/user/addresses', label: 'Addresses', icon: MapPin },
    { href: '/user/payments', label: 'Payments', icon: CreditCard },
    { href: '/user/notifications', label: 'Notifications', icon: Bell },
    { href: '/user/support', label: 'Support', icon: HelpCircle },
];

export function UserSidebar() {
    const page = usePage<SharedData>();
    const currentUrl = page.url;

    return (
        <aside className="w-64 border-r bg-white min-h-[calc(100vh-4rem)]">
            <nav className="p-4 space-y-1">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentUrl === item.href || currentUrl.startsWith(item.href + '/');

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                isActive
                                    ? 'bg-primary text-white'
                                    : 'text-gray-700 hover:bg-gray-100'
                            )}
                        >
                            <Icon className="h-5 w-5" />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}

