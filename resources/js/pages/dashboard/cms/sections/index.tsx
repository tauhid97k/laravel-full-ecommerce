import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface Section {
    id: number;
    key: string;
    name: string;
    page: string;
    title?: string;
    is_active: boolean;
    sort_order: number;
}

interface Props {
    sections: Section[];
    currentPage: string;
    pages: string[];
}

export default function CmsSectionsIndex({ sections, currentPage, pages }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this section?')) {
            router.delete(`/dashboard/cms/sections/${id}`, {
                onSuccess: () => {
                    toast.success('Section deleted successfully');
                },
                onError: () => {
                    toast.error('Failed to delete section');
                },
            });
        }
    };

    return (
        <AppLayout>
            <Head title="CMS Sections" />
            
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">CMS Sections</h1>
                        <p className="text-muted-foreground">
                            Manage page sections and content blocks
                        </p>
                    </div>
                    <Link href="/dashboard/cms/sections/create">
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Create Section
                        </Button>
                    </Link>
                </div>

                <div className="flex gap-2 mb-4">
                    {pages.map(page => (
                        <Button
                            key={page}
                            variant={currentPage === page ? 'default' : 'outline'}
                            onClick={() => router.get('/dashboard/cms/sections', { page })}
                        >
                            {page.charAt(0).toUpperCase() + page.slice(1)}
                        </Button>
                    ))}
                </div>

                <div className="grid gap-4">
                    {sections.length === 0 ? (
                        <Card>
                            <CardContent className="py-10 text-center">
                                <p className="text-muted-foreground">No sections found for this page.</p>
                                <Link href="/dashboard/cms/sections/create">
                                    <Button className="mt-4" variant="outline">
                                        <Plus className="mr-2 h-4 w-4" />
                                        Create First Section
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>
                    ) : (
                        sections.map(section => (
                            <Card key={section.id}>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle>{section.name}</CardTitle>
                                            <CardDescription>
                                                Key: <code className="text-xs">{section.key}</code> | 
                                                Page: {section.page}
                                            </CardDescription>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {section.is_active ? (
                                                <Badge variant="default">Active</Badge>
                                            ) : (
                                                <Badge variant="secondary">Inactive</Badge>
                                            )}
                                            <Link href={`/dashboard/cms/sections/${section.id}/edit`}>
                                                <Button variant="outline" size="sm">
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleDelete(section.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardHeader>
                                {section.title && (
                                    <CardContent>
                                        <p className="text-sm">{section.title}</p>
                                    </CardContent>
                                )}
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

