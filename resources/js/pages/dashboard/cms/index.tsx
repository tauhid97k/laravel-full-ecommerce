import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Globe,
    HelpCircle,
    Layers,
    Search,
    Settings,
    Type,
} from 'lucide-react';

interface CmsStats {
    sections: number;
    faqs: number;
    seoPages: number;
}

interface Props {
    stats: CmsStats;
}

const cmsFeatures = [
    {
        title: 'Site Settings',
        description:
            'Configure global site settings, branding, contact info, and social links',
        icon: Settings,
        href: '/management/cms/settings',
        color: 'bg-blue-500',
        features: [
            'Site Name & Logo',
            'Contact Information',
            'Social Media Links',
            'Footer Content',
        ],
    },
    {
        title: 'Page Sections',
        description:
            'Manage content blocks and sections displayed across your website pages',
        icon: Layers,
        href: '/management/cms/sections',
        color: 'bg-purple-500',
        features: [
            'Hero Banners',
            'Feature Sections',
            'Content Blocks',
            'Call-to-Actions',
        ],
    },
    {
        title: 'FAQs',
        description:
            'Manage frequently asked questions to help customers find answers quickly',
        icon: HelpCircle,
        href: '/management/cms/faqs',
        color: 'bg-amber-500',
        features: [
            'Question Categories',
            'Rich Text Answers',
            'Sort Order',
            'Active/Inactive',
        ],
    },
    {
        title: 'SEO Management',
        description:
            'Optimize meta titles, descriptions, and keywords for better search rankings',
        icon: Search,
        href: '/management/cms/seo',
        color: 'bg-rose-500',
        features: [
            'Meta Titles',
            'Meta Descriptions',
            'Open Graph Tags',
            'Page-specific SEO',
        ],
    },
];

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Content Management', href: '/management/cms' },
];

export default function CmsIndex({ stats }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Content Management" />

            <div className="space-y-8">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/dashboard">
                            <ArrowLeft />
                        </Link>
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold tracking-tight">
                            Content Management
                        </h1>
                        <p className="mt-1 text-muted-foreground">
                            Manage your website content, settings, and SEO from
                            one place
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Globe className="h-8 w-8 text-muted-foreground" />
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-white dark:border-purple-800 dark:from-purple-950/20 dark:to-background">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">
                                        {stats?.sections || 0}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Sections
                                    </p>
                                </div>
                                <Layers className="h-8 w-8 text-purple-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-white dark:border-amber-800 dark:from-amber-950/20 dark:to-background">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">
                                        {stats?.faqs || 0}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        FAQs
                                    </p>
                                </div>
                                <HelpCircle className="h-8 w-8 text-amber-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-rose-200 bg-gradient-to-br from-rose-50 to-white dark:border-rose-800 dark:from-rose-950/20 dark:to-background">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">
                                        {stats?.seoPages || 0}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        SEO Pages
                                    </p>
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
                                className="group overflow-hidden transition-all duration-300 hover:border-primary/50 hover:shadow-lg"
                            >
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between">
                                        <div
                                            className={`rounded-xl p-3 ${feature.color} text-white shadow-lg`}
                                        >
                                            <Icon className="h-6 w-6" />
                                        </div>
                                    </div>
                                    <CardTitle className="mt-4 text-xl">
                                        {feature.title}
                                    </CardTitle>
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
                                            className="w-full justify-between transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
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
                <Card className="border-slate-200 bg-gradient-to-r from-slate-50 to-slate-100 dark:border-slate-700 dark:from-slate-900 dark:to-slate-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Type className="h-5 w-5" />
                            Quick Tips for Content Management
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="space-y-2">
                                <h4 className="text-sm font-medium">
                                    🎨 Consistent Branding
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                    Keep your site settings updated with
                                    consistent logos, colors, and messaging
                                    across all pages.
                                </p>
                            </div>
                            <div className="space-y-2">
                                <h4 className="text-sm font-medium">
                                    🔍 SEO Best Practices
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                    Write unique meta titles and descriptions
                                    for each page. Keep titles under 60
                                    characters.
                                </p>
                            </div>
                            <div className="space-y-2">
                                <h4 className="text-sm font-medium">
                                    📱 Mobile-First Content
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                    Test your content sections on mobile devices
                                    to ensure a great experience for all users.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
