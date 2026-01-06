import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit } from 'lucide-react';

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
        { identifier: 'home', name: 'Home Page' },
        { identifier: 'about', name: 'About Page' },
        { identifier: 'contact', name: 'Contact Page' },
        { identifier: 'wine-lounge', name: 'Wine Lounge' },
        { identifier: 'events.index', name: 'Events List' },
        { identifier: 'blogs.index', name: 'Blogs List' },
    ];

    return (
        <AppLayout>
            <Head title="SEO Management" />
            
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">SEO Management</h1>
                    <p className="text-muted-foreground">
                        Manage SEO settings for each page
                    </p>
                </div>

                <div className="grid gap-4">
                    {commonPages.map(page => {
                        const seo = seoPages.find(s => s.page_identifier === page.identifier);
                        return (
                            <Card key={page.identifier}>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle>{page.name}</CardTitle>
                                            <CardDescription>
                                                Identifier: <code className="text-xs">{page.identifier}</code>
                                            </CardDescription>
                                        </div>
                                        <Link href={`/dashboard/cms/seo/${page.identifier}/edit`}>
                                            <Button variant="outline" size="sm">
                                                <Edit className="mr-2 h-4 w-4" />
                                                {seo ? 'Edit SEO' : 'Configure SEO'}
                                            </Button>
                                        </Link>
                                    </div>
                                </CardHeader>
                                {seo && (
                                    <CardContent>
                                        <div className="space-y-2 text-sm">
                                            {seo.meta_title && (
                                                <div>
                                                    <strong>Title:</strong> {seo.meta_title}
                                                </div>
                                            )}
                                            {seo.meta_description && (
                                                <div>
                                                    <strong>Description:</strong> {seo.meta_description.substring(0, 100)}...
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                )}
                            </Card>
                        );
                    })}
                </div>
            </div>
        </AppLayout>
    );
}

