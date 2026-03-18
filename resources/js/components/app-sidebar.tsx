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
                href: '/management/users',
                icon: User,
            },
            {
                title: 'Roles',
                href: '/management/roles',
                icon: Shield,
            },
            {
                title: 'Categories',
                href: '/management/categories',
                icon: FolderTree,
            },
            {
                title: 'Regions',
                href: '/management/regions',
                icon: MapPin,
            },
            {
                title: 'Products',
                href: '/management/products',
                icon: Package,
            },
            {
                title: 'Product Reviews',
                href: '/management/product-reviews',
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
                href: '/management/blogs',
                icon: BookOpen,
            },
            {
                title: 'Orders',
                href: '/management/orders',
                icon: ShoppingCart,
            },
            {
                title: 'Delivery Settings',
                href: '/management/delivery-settings',
                icon: Truck,
            },
            {
                title: 'Transactions',
                href: '/management/transactions',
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
                href: '/management/homepage-offers',
                icon: Gift,
            },
            {
                title: 'Activities',
                href: '/management/activities',
                icon: Activity,
            },
            {
                title: 'Notifications',
                href: '/management/notifications',
                icon: Bell,
                badge: unreadCount > 0 ? unreadCount : null,
            },
            {
                title: 'CMS',
                href: '/management/cms',
                icon: Globe,
                items: [
                    {
                        title: 'Overview',
                        href: '/management/cms',
                        icon: LayoutGrid,
                    },
                    {
                        title: 'Site Settings',
                        href: '/management/cms/settings',
                        icon: Settings,
                    },
                    {
                        title: 'Sections',
                        href: '/management/cms/sections',
                        icon: FileText,
                    },
                    {
                        title: 'FAQs',
                        href: '/management/cms/faqs',
                        icon: HelpCircle,
                    },
                    {
                        title: 'SEO',
                        href: '/management/cms/seo',
                        icon: Search,
                    },
                    {
                        title: 'Legal Pages',
                        href: '/management/cms/legal-pages',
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
