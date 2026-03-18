import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FieldError, FieldGroup, FieldLabel, FieldSet } from '@/components/ui/field';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { ArrowLeft, Save } from 'lucide-react';
import { type BreadcrumbItem } from '@/types';
import { toast } from 'sonner';
import type { FormDataConvertible } from '@inertiajs/core';

interface LegalPage {
    id: number | null;
    slug: string;
    title: string;
    content: string;
    is_active: boolean;
}

interface Props {
    page: LegalPage;
    pageLabel: string;
}

export default function EditLegalPage({ page, pageLabel }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'CMS', href: '/management/cms' },
        { title: 'Legal Pages', href: '/management/cms/legal-pages' },
        { title: pageLabel, href: '#' },
    ];

    const form = useForm({
        title: page.title,
        content: page.content || '',
        is_active: page.is_active,
    });

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.put(`/management/cms/legal-pages/${page.slug}`, form.data as Record<string, FormDataConvertible>, {
            onSuccess: () => {
                toast.success('Page updated successfully');
            },
            onError: (errors) => {
                form.setError(errors as Record<string, string>);
                toast.error('Failed to update page. Please check the form.');
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${pageLabel}`} />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">Edit {pageLabel}</h1>
                        <p className="text-muted-foreground">
                            Update the content for this page
                        </p>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href="/management/cms/legal-pages">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Legal Pages
                        </Link>
                    </Button>
                </div>

                <form onSubmit={onSubmit}>
                    <FieldSet disabled={form.processing}>
                        <Card>
                            <CardHeader>
                                <CardTitle>Page Content</CardTitle>
                                <CardDescription>
                                    Edit the title and content of this page. The content supports rich text formatting.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <FieldGroup>
                                    <FieldLabel htmlFor="title">Page Title *</FieldLabel>
                                    <Input
                                        id="title"
                                        value={form.data.title}
                                        onChange={(e) => form.setData('title', e.target.value)}
                                        placeholder="Enter page title"
                                        required
                                    />
                                    <FieldError>{form.errors.title}</FieldError>
                                </FieldGroup>

                                <FieldGroup>
                                    <FieldLabel htmlFor="content">Page Content *</FieldLabel>
                                    <RichTextEditor
                                        value={form.data.content}
                                        onChange={(value) => form.setData('content', value)}
                                        placeholder="Enter page content..."
                                        editorClassName="min-h-[400px]"
                                    />
                                    <FieldError>{form.errors.content}</FieldError>
                                </FieldGroup>

                                <FieldGroup>
                                    <div className="flex items-center space-x-2">
                                        <input
                                            type="checkbox"
                                            id="is_active"
                                            checked={form.data.is_active}
                                            onChange={(e) => form.setData('is_active', e.target.checked)}
                                            className="h-4 w-4 rounded border-gray-300 text-[#6D182F] focus:ring-[#6D182F]"
                                        />
                                        <FieldLabel htmlFor="is_active" className="cursor-pointer">
                                            Publish this page
                                        </FieldLabel>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        When unchecked, the page will show a "Coming Soon" message to visitors.
                                    </p>
                                </FieldGroup>

                                <div className="flex justify-end gap-4 pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        asChild
                                        disabled={form.processing}
                                    >
                                        <Link href="/management/cms/legal-pages">Cancel</Link>
                                    </Button>
                                    <Button
                                        type="submit"
                                        disabled={form.processing}
                                        className="bg-[#6D182F] hover:bg-[#5a1426]"
                                    >
                                        <Save className="h-4 w-4 mr-2" />
                                        {form.processing ? 'Saving...' : 'Save Changes'}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </FieldSet>
                </form>
            </div>
        </AppLayout>
    );
}
