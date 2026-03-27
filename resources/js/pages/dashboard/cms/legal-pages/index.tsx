import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Edit, Eye, FileText } from 'lucide-react';

interface LegalPage {
    id: number | null;
    slug: string;
    title: string;
    content: string;
    is_active: boolean;
    updated_at: string | null;
}

interface Props {
    pages: LegalPage[];
    pageLabels: Record<string, string>;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'CMS', href: '/management/cms' },
    { title: 'Legal Pages', href: '#' },
];

export default function LegalPagesIndex({ pages }: Props) {
    const getSlugUrl = (slug: string) => {
        const urlMap: Record<string, string> = {
            'terms-and-conditions': '/terms',
            'privacy-policy': '/privacy',
            'returns-and-refunds': '/refund',
            'delivery-info': '/delivery',
        };
        return urlMap[slug] || `/${slug}`;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Legal Pages" />

            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/management/cms">
                            <ArrowLeft />
                        </Link>
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-2xl font-semibold">Legal Pages</h1>
                        <p className="text-muted-foreground">
                            Manage your website's legal and informational pages
                        </p>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            Legal & Policy Pages
                        </CardTitle>
                        <CardDescription>
                            Edit the content of your terms, privacy policy,
                            refund policy, and delivery information pages.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Page</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Last Updated</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {pages.map((page) => (
                                    <TableRow key={page.slug}>
                                        <TableCell>
                                            <div>
                                                <p className="font-medium">
                                                    {page.title}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    /{page.slug}
                                                </p>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    page.is_active
                                                        ? 'default'
                                                        : 'secondary'
                                                }
                                            >
                                                {page.is_active
                                                    ? 'Active'
                                                    : 'Draft'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {page.updated_at || 'Never'}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <a
                                                        href={getSlugUrl(
                                                            page.slug,
                                                        )}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </a>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={`/management/cms/legal-pages/${page.slug}/edit`}
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
