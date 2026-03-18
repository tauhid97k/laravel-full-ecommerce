import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Search,
    Edit,
    ArrowLeft,
    CheckCircle,
    AlertCircle,
    Globe,
    FileText,
    Home,
    Calendar,
    BookOpen,
    Wine,
    Phone,
    Info,
} from 'lucide-react';

interface SeoPage {
    id: number;
    page_identifier: string;
    meta_title?: string;
    meta_description?: string;
}

interface Props {
    seoPages: SeoPage[];
}

export default function CmsSeoIndex({ seoPages }: Props) {
    const commonPages = [
        { identifier: 'home', name: 'Home Page', icon: Home, description: 'Main landing page' },
        { identifier: 'about', name: 'About Page', icon: Info, description: 'About your business' },
        { identifier: 'contact', name: 'Contact Page', icon: Phone, description: 'Contact information' },
        { identifier: 'wine-lounge', name: 'Wine Lounge', icon: Wine, description: 'Wine lounge & reservations' },
        { identifier: 'events.index', name: 'Events List', icon: Calendar, description: 'Upcoming events page' },
        { identifier: 'blogs.index', name: 'Blogs List', icon: BookOpen, description: 'Blog articles page' },
    ];

    const getSeoStatus = (pageId: string) => {
        const seo = seoPages.find(s => s.page_identifier === pageId);
        if (!seo) return 'not_configured';
        if (seo.meta_title && seo.meta_description) return 'complete';
        return 'partial';
    };

    const configuredCount = commonPages.filter(p => getSeoStatus(p.identifier) !== 'not_configured').length;
    const completeCount = commonPages.filter(p => getSeoStatus(p.identifier) === 'complete').length;

    return (
        <AppLayout>
            <Head title="SEO Management" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/management/cms">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                                <Search className="h-6 w-6 text-rose-500" />
                                SEO Management
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Optimize meta tags for better search engine rankings
                            </p>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">{commonPages.length}</p>
                                    <p className="text-sm text-muted-foreground">Total Pages</p>
                                </div>
                                <FileText className="h-8 w-8 text-muted-foreground/50" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">{completeCount}</p>
                                    <p className="text-sm text-muted-foreground">Fully Optimized</p>
                                </div>
                                <CheckCircle className="h-8 w-8 text-green-500/50" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">{configuredCount - completeCount}</p>
                                    <p className="text-sm text-muted-foreground">Partial</p>
                                </div>
                                <AlertCircle className="h-8 w-8 text-amber-500/50" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">{commonPages.length - configuredCount}</p>
                                    <p className="text-sm text-muted-foreground">Not Configured</p>
                                </div>
                                <Globe className="h-8 w-8 text-gray-500/50" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* SEO Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Page SEO Settings</CardTitle>
                        <CardDescription>
                            Configure meta titles and descriptions for each page
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Page</TableHead>
                                        <TableHead>Meta Title</TableHead>
                                        <TableHead>Meta Description</TableHead>
                                        <TableHead className="text-center">Status</TableHead>
                                        <TableHead className="text-right">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {commonPages.map((page) => {
                                        const seo = seoPages.find(s => s.page_identifier === page.identifier);
                                        const status = getSeoStatus(page.identifier);
                                        const Icon = page.icon;

                                        return (
                                            <TableRow key={page.identifier}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className="p-2 rounded-lg bg-muted">
                                                            <Icon className="h-4 w-4 text-muted-foreground" />
                                                        </div>
                                                        <div>
                                                            <div className="font-medium">{page.name}</div>
                                                            <div className="text-xs text-muted-foreground">
                                                                {page.description}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {seo?.meta_title ? (
                                                        <span className="text-sm line-clamp-1 max-w-[200px]">
                                                            {seo.meta_title}
                                                        </span>
                                                    ) : (
                                                        <span className="text-sm text-muted-foreground italic">
                                                            Not set
                                                        </span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {seo?.meta_description ? (
                                                        <span className="text-sm text-muted-foreground line-clamp-1 max-w-[250px]">
                                                            {seo.meta_description}
                                                        </span>
                                                    ) : (
                                                        <span className="text-sm text-muted-foreground italic">
                                                            Not set
                                                        </span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    {status === 'complete' && (
                                                        <Badge className="bg-green-100 text-green-800 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400">
                                                            <CheckCircle className="mr-1 h-3 w-3" />
                                                            Complete
                                                        </Badge>
                                                    )}
                                                    {status === 'partial' && (
                                                        <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400">
                                                            <AlertCircle className="mr-1 h-3 w-3" />
                                                            Partial
                                                        </Badge>
                                                    )}
                                                    {status === 'not_configured' && (
                                                        <Badge variant="secondary">
                                                            <Globe className="mr-1 h-3 w-3" />
                                                            Not Set
                                                        </Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Link href={`/management/cms/seo/${page.identifier}/edit`}>
                                                        <Button variant="outline" size="sm">
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            {seo ? 'Edit' : 'Configure'}
                                                        </Button>
                                                    </Link>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>

                {/* SEO Tips */}
                <Card className="bg-gradient-to-r from-rose-50 to-rose-100/50 dark:from-rose-950/20 dark:to-rose-900/10 border-rose-200 dark:border-rose-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Search className="h-5 w-5 text-rose-500" />
                            SEO Best Practices
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="space-y-2">
                                <h4 className="font-medium text-sm">📝 Meta Titles</h4>
                                <p className="text-sm text-muted-foreground">
                                    Keep titles under 60 characters. Include your primary keyword near the beginning.
                                </p>
                            </div>
                            <div className="space-y-2">
                                <h4 className="font-medium text-sm">📋 Meta Descriptions</h4>
                                <p className="text-sm text-muted-foreground">
                                    Aim for 150-160 characters. Write compelling copy that encourages clicks.
                                </p>
                            </div>
                            <div className="space-y-2">
                                <h4 className="font-medium text-sm">🎯 Unique Content</h4>
                                <p className="text-sm text-muted-foreground">
                                    Each page should have unique meta tags that accurately describe its content.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

