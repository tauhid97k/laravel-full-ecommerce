import { NavMain } from '@/components/nav-main';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useNotifications } from '@/hooks/use-notifications';
import { dashboard } from '@/routes';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import {
    Activity,
    Banknote,
    Bell,
    FolderTree,
    LayoutGrid,
    Package,
    Shield,
    ShoppingCart,
    Star,
    User,
    Settings,
    FileText,
    HelpCircle,
    Search,
    Calendar,
    BookOpen,
    Globe,
    MapPin,
    Gift,
    Sparkles,
    UtensilsCrossed,
    Truck,
    CreditCard,
} from 'lucide-react';
import { useMemo } from 'react';
import AppLogo from './app-logo';
import { NavUser } from './nav-user';

// const footerNavItems: NavItem[] = [
//     {
//         title: 'Settings',
//         href: '#',
//         icon: Settings,
//     },
// ];

export function AppSidebar() {
    const { unreadCount } = useNotifications();

    const mainNavItems: NavItem[] = useMemo(
        () => [
            {
                title: 'Dashboard',
                href: dashboard(),
                icon: LayoutGrid,
            },
            {
                title: 'Users',
                href: '/dashboard/users',
                icon: User,
            },
            {
                title: 'Roles',
                href: '/dashboard/roles',
                icon: Shield,
            },
            {
                title: 'Categories',
                href: '/dashboard/categories',
                icon: FolderTree,
            },
            {
                title: 'Regions',
                href: '/dashboard/regions',
                icon: MapPin,
            },
            {
                title: 'Products',
                href: '/dashboard/products',
                icon: Package,
            },
            {
                title: 'Product Reviews',
                href: '/dashboard/product-reviews',
                icon: Star,
            },
            {
                title: 'Events',
                href: '/management/events',
                icon: Calendar,
            },
            {
                title: 'Reservations',
                href: '/management/reservations',
                icon: UtensilsCrossed,
            },
            {
                title: 'Blogs',
                href: '/dashboard/blogs',
                icon: BookOpen,
            },
            {
                title: 'Orders',
                href: '/dashboard/orders',
                icon: ShoppingCart,
            },
            {
                title: 'Delivery Settings',
                href: '/management/delivery-settings',
                icon: Truck,
            },
            {
                title: 'Transactions',
                href: '/dashboard/transactions',
                icon: Banknote,
            },
            {
                title: 'Gift Cards',
                href: '/management/gift-cards',
                icon: CreditCard,
                items: [
                    {
                        title: 'Issued Cards',
                        href: '/management/gift-cards',
                        icon: Gift,
                    },
                    {
                        title: 'Products',
                        href: '/management/gift-cards/products',
                        icon: Sparkles,
                    },
                ],
            },
            {
                title: 'Homepage Offers',
                href: '/dashboard/homepage-offers',
                icon: Gift,
            },
            {
                title: 'Activities',
                href: '/dashboard/activities',
                icon: Activity,
            },
            {
                title: 'Notifications',
                href: '/dashboard/notifications',
                icon: Bell,
                badge: unreadCount > 0 ? unreadCount : null,
            },
            {
                title: 'CMS',
                href: '/dashboard/cms',
                icon: Globe,
                items: [
                    {
                        title: 'Overview',
                        href: '/dashboard/cms',
                        icon: LayoutGrid,
                    },
                    {
                        title: 'Site Settings',
                        href: '/dashboard/cms/settings',
                        icon: Settings,
                    },
                    {
                        title: 'Sections',
                        href: '/dashboard/cms/sections',
                        icon: FileText,
                    },
                    {
                        title: 'FAQs',
                        href: '/dashboard/cms/faqs',
                        icon: HelpCircle,
                    },
                    {
                        title: 'SEO',
                        href: '/dashboard/cms/seo',
                        icon: Search,
                    },
                    {
                        title: 'Legal Pages',
                        href: '/dashboard/cms/legal-pages',
                        icon: FileText,
                    },
                ],
            },
        ],
        [unreadCount],
    );

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem className="flex justify-center">
                        <Link href={dashboard()} prefetch>
                            <AppLogo />
                        </Link>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                {/* <NavFooter items={footerNavItems} className="mt-auto" /> */}
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
