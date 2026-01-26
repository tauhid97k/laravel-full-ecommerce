import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Settings,
    Menu,
    HelpCircle,
    Search,
    ArrowRight,
    Globe,
    Type,
    Layers,
} from 'lucide-react';

interface CmsStats {
    sections: number;
    faqs: number;
    menus: number;
    seoPages: number;
}

interface Props {
    stats: CmsStats;
}

const cmsFeatures = [
    {
        title: 'Site Settings',
        description: 'Configure global site settings, branding, contact info, and social links',
        icon: Settings,
        href: '/dashboard/cms/settings',
        color: 'bg-blue-500',
        features: ['Site Name & Logo', 'Contact Information', 'Social Media Links', 'Footer Content'],
    },
    {
        title: 'Page Sections',
        description: 'Manage content blocks and sections displayed across your website pages',
        icon: Layers,
        href: '/dashboard/cms/sections',
        color: 'bg-purple-500',
        features: ['Hero Banners', 'Feature Sections', 'Content Blocks', 'Call-to-Actions'],
    },
    {
        title: 'Navigation Menus',
        description: 'Create and organize navigation menus for header, footer, and mobile',
        icon: Menu,
        href: '/dashboard/cms/menus',
        color: 'bg-green-500',
        features: ['Header Navigation', 'Footer Links', 'Mobile Menu', 'Dropdown Menus'],
    },
    {
        title: 'FAQs',
        description: 'Manage frequently asked questions to help customers find answers quickly',
        icon: HelpCircle,
        href: '/dashboard/cms/faqs',
        color: 'bg-amber-500',
        features: ['Question Categories', 'Rich Text Answers', 'Sort Order', 'Active/Inactive'],
    },
    {
        title: 'SEO Management',
        description: 'Optimize meta titles, descriptions, and keywords for better search rankings',
        icon: Search,
        href: '/dashboard/cms/seo',
        color: 'bg-rose-500',
        features: ['Meta Titles', 'Meta Descriptions', 'Open Graph Tags', 'Page-specific SEO'],
    },
];

export default function CmsIndex({ stats }: Props) {
    return (
        <AppLayout>
            <Head title="Content Management" />

            <div className="space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Content Management</h1>
                        <p className="text-muted-foreground mt-1">
                            Manage your website content, settings, and SEO from one place
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Globe className="h-8 w-8 text-muted-foreground" />
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card className="bg-gradient-to-br from-purple-50 to-white dark:from-purple-950/20 dark:to-background border-purple-200 dark:border-purple-800">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">{stats?.sections || 0}</p>
                                    <p className="text-sm text-muted-foreground">Sections</p>
                                </div>
                                <Layers className="h-8 w-8 text-purple-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-amber-50 to-white dark:from-amber-950/20 dark:to-background border-amber-200 dark:border-amber-800">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">{stats?.faqs || 0}</p>
                                    <p className="text-sm text-muted-foreground">FAQs</p>
                                </div>
                                <HelpCircle className="h-8 w-8 text-amber-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-green-50 to-white dark:from-green-950/20 dark:to-background border-green-200 dark:border-green-800">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">{stats?.menus || 0}</p>
                                    <p className="text-sm text-muted-foreground">Menus</p>
                                </div>
                                <Menu className="h-8 w-8 text-green-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-rose-50 to-white dark:from-rose-950/20 dark:to-background border-rose-200 dark:border-rose-800">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">{stats?.seoPages || 0}</p>
                                    <p className="text-sm text-muted-foreground">SEO Pages</p>
                                </div>
                                <Search className="h-8 w-8 text-rose-500" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* CMS Feature Cards */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {cmsFeatures.map((feature) => {
                        const Icon = feature.icon;
                        return (
                            <Card
                                key={feature.title}
                                className="group hover:shadow-lg transition-all duration-300 hover:border-primary/50 overflow-hidden"
                            >
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between">
                                        <div className={`p-3 rounded-xl ${feature.color} text-white shadow-lg`}>
                                            <Icon className="h-6 w-6" />
                                        </div>
                                    </div>
                                    <CardTitle className="mt-4 text-xl">{feature.title}</CardTitle>
                                    <CardDescription className="text-sm">
                                        {feature.description}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex flex-wrap gap-2">
                                        {feature.features.map((item) => (
                                            <Badge
                                                key={item}
                                                variant="secondary"
                                                className="text-xs font-normal"
                                            >
                                                {item}
                                            </Badge>
                                        ))}
                                    </div>
                                    <Link href={feature.href}>
                                        <Button
                                            variant="ghost"
                                            className="w-full justify-between group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                                        >
                                            Manage {feature.title}
                                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                        </Button>
                                    </Link>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {/* Quick Tips */}
                <Card className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 border-slate-200 dark:border-slate-700">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Type className="h-5 w-5" />
                            Quick Tips for Content Management
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="space-y-2">
                                <h4 className="font-medium text-sm">🎨 Consistent Branding</h4>
                                <p className="text-sm text-muted-foreground">
                                    Keep your site settings updated with consistent logos, colors, and messaging across all pages.
                                </p>
                            </div>
                            <div className="space-y-2">
                                <h4 className="font-medium text-sm">🔍 SEO Best Practices</h4>
                                <p className="text-sm text-muted-foreground">
                                    Write unique meta titles and descriptions for each page. Keep titles under 60 characters.
                                </p>
                            </div>
                            <div className="space-y-2">
                                <h4 className="font-medium text-sm">📱 Mobile-First Content</h4>
                                <p className="text-sm text-muted-foreground">
                                    Test your content sections on mobile devices to ensure a great experience for all users.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
