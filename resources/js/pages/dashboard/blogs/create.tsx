import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Upload } from 'lucide-react';
import { useState } from 'react';
import slugify from 'slugify';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Blogs', href: '/management/blogs' },
    { title: 'Create', href: '/management/blogs/create' },
];

export default function CreateBlog() {
    const [featuredImagePreview, setFeaturedImagePreview] = useState<
        string | null
    >(null);

    const form = useForm<{
        title: string;
        slug: string;
        excerpt: string;
        content: string;
        featured_image: File | null;
        status: string;
        is_featured: boolean;
        published_at: string;
        meta_title: string;
        meta_description: string;
        meta_keywords: string;
    }>({
        title: '',
        slug: '',
        excerpt: '',
        content: '',
        featured_image: null,
        status: 'draft',
        is_featured: false,
        published_at: '',
        meta_title: '',
        meta_description: '',
        meta_keywords: '',
    });

    // Auto-generate slug from title
    const handleTitleChange = (value: string) => {
        form.setData('title', value);
        if (
            !form.data.slug ||
            form.data.slug ===
                slugify(form.data.title, { lower: true, strict: true })
        ) {
            form.setData('slug', slugify(value, { lower: true, strict: true }));
        }
    };

    // Handle featured image upload
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFeaturedImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
            form.setData('featured_image', file);
        }
    };

    // Handle drag and drop
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();

        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFeaturedImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
            form.setData('featured_image', file);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const removeImage = () => {
        setFeaturedImagePreview(null);
        form.setData('featured_image', null);
    };

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/management/blogs', {
            forceFormData: true,
            onSuccess: () => {
                toast.success('Blog created successfully');
                router.visit('/management/blogs');
            },
            onError: (errors) => {
                console.error('Form errors:', errors);
                toast.error('Failed to create blog. Please check the form.');
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Blog" />

            <div className="flex flex-col gap-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold">Create Blog</h1>
                    <Button variant="outline" asChild>
                        <Link href="/management/blogs">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Go Back
                        </Link>
                    </Button>
                </div>

                <form onSubmit={onSubmit}>
                    <FieldSet disabled={form.processing}>
                        <div className="flex flex-col gap-6">
                            {/* Basic Information */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Basic Information</CardTitle>
                                    <CardDescription>
                                        Enter the basic details for your blog
                                        post
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    <FieldGroup>
                                        <FieldLabel htmlFor="title">
                                            Title *
                                        </FieldLabel>
                                        <Input
                                            id="title"
                                            value={form.data.title}
                                            onChange={(e) =>
                                                handleTitleChange(
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Enter blog title"
                                            required
                                        />
                                        <FieldError>
                                            {form.errors.title}
                                        </FieldError>
                                    </FieldGroup>

                                    <FieldGroup>
                                        <FieldLabel htmlFor="slug">
                                            Slug
                                        </FieldLabel>
                                        <Input
                                            id="slug"
                                            value={form.data.slug}
                                            onChange={(e) =>
                                                form.setData(
                                                    'slug',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="blog-post-slug"
                                        />
                                        <FieldError>
                                            {form.errors.slug}
                                        </FieldError>
                                        <p className="text-sm text-muted-foreground">
                                            URL-friendly version of the title.
                                            Leave empty to auto-generate.
                                        </p>
                                    </FieldGroup>

                                    <FieldGroup>
                                        <FieldLabel htmlFor="excerpt">
                                            Excerpt
                                        </FieldLabel>
                                        <Textarea
                                            id="excerpt"
                                            value={form.data.excerpt}
                                            onChange={(e) =>
                                                form.setData(
                                                    'excerpt',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="A short description of your blog post"
                                            rows={3}
                                            maxLength={500}
                                        />
                                        <FieldError>
                                            {form.errors.excerpt}
                                        </FieldError>
                                        <p className="text-sm text-muted-foreground">
                                            {form.data.excerpt.length}/500
                                            characters
                                        </p>
                                    </FieldGroup>
                                </CardContent>
                            </Card>

                            {/* Featured Image */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Featured Image</CardTitle>
                                    <CardDescription>
                                        Upload a featured image for your blog
                                        post
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <FieldGroup>
                                        {featuredImagePreview ? (
                                            <div className="relative">
                                                <img
                                                    src={featuredImagePreview}
                                                    alt="Featured image preview"
                                                    className="h-64 w-full rounded-lg object-cover"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={removeImage}
                                                    className="absolute top-2 right-2"
                                                >
                                                    Remove
                                                </Button>
                                            </div>
                                        ) : (
                                            <div
                                                className="rounded-lg border-2 border-dashed border-gray-300 p-8 text-center"
                                                onDrop={handleDrop}
                                                onDragOver={handleDragOver}
                                            >
                                                <Upload className="mx-auto mb-4 h-12 w-12 text-gray-400" />
                                                <label
                                                    htmlFor="featured_image"
                                                    className="cursor-pointer"
                                                >
                                                    <span className="text-sm font-medium text-[#6D182F] hover:text-[#5a1426]">
                                                        Click to upload or drag
                                                        and drop
                                                    </span>
                                                    <input
                                                        id="featured_image"
                                                        type="file"
                                                        accept="image/jpeg,image/png,image/webp"
                                                        onChange={
                                                            handleImageChange
                                                        }
                                                        className="hidden"
                                                    />
                                                </label>
                                                <p className="mt-2 text-xs text-gray-500">
                                                    PNG, JPG, WEBP up to 5MB
                                                </p>
                                            </div>
                                        )}
                                        <FieldError>
                                            {form.errors.featured_image}
                                        </FieldError>
                                    </FieldGroup>
                                </CardContent>
                            </Card>

                            {/* Content */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Content *</CardTitle>
                                    <CardDescription>
                                        Write your blog post content using the
                                        rich text editor
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <FieldGroup>
                                        <RichTextEditor
                                            value={form.data.content}
                                            onChange={(value) =>
                                                form.setData('content', value)
                                            }
                                            placeholder="Start writing your blog post..."
                                            editorClassName="min-h-[500px]"
                                        />
                                        <FieldError>
                                            {form.errors.content}
                                        </FieldError>
                                    </FieldGroup>
                                </CardContent>
                            </Card>

                            {/* Settings */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Settings</CardTitle>
                                    <CardDescription>
                                        Configure publication and SEO settings
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                        <FieldGroup>
                                            <FieldLabel htmlFor="status">
                                                Publication Status *
                                            </FieldLabel>
                                            <Select
                                                value={form.data.status}
                                                onValueChange={(value) => {
                                                    form.setData(
                                                        'status',
                                                        value,
                                                    );
                                                    if (value === 'published') {
                                                        // Set to current date and time in local timezone for datetime-local input
                                                        if (
                                                            !form.data
                                                                .published_at
                                                        ) {
                                                            const now =
                                                                new Date();
                                                            const year =
                                                                now.getFullYear();
                                                            const month =
                                                                String(
                                                                    now.getMonth() +
                                                                        1,
                                                                ).padStart(
                                                                    2,
                                                                    '0',
                                                                );
                                                            const day = String(
                                                                now.getDate(),
                                                            ).padStart(2, '0');
                                                            const hours =
                                                                String(
                                                                    now.getHours(),
                                                                ).padStart(
                                                                    2,
                                                                    '0',
                                                                );
                                                            const minutes =
                                                                String(
                                                                    now.getMinutes(),
                                                                ).padStart(
                                                                    2,
                                                                    '0',
                                                                );
                                                            form.setData(
                                                                'published_at',
                                                                `${year}-${month}-${day}T${hours}:${minutes}`,
                                                            );
                                                        }
                                                    } else {
                                                        // Clear published_at when switching to draft or archived
                                                        form.setData(
                                                            'published_at',
                                                            '',
                                                        );
                                                    }
                                                }}
                                            >
                                                <SelectTrigger
                                                    id="status"
                                                    className="w-full"
                                                >
                                                    <SelectValue placeholder="Select status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="draft">
                                                        Draft - Save as draft
                                                        (not visible on
                                                        frontend)
                                                    </SelectItem>
                                                    <SelectItem value="published">
                                                        Published - Publish
                                                        immediately (visible on
                                                        frontend)
                                                    </SelectItem>
                                                    <SelectItem value="archived">
                                                        Archived - Archive this
                                                        post
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FieldError>
                                                {form.errors.status}
                                            </FieldError>
                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {form.data.status === 'draft' &&
                                                    'This post will be saved as a draft and will not appear on the frontend.'}
                                                {form.data.status ===
                                                    'published' &&
                                                    'This post will be published and visible on the frontend immediately.'}
                                                {form.data.status ===
                                                    'archived' &&
                                                    'This post will be archived and hidden from the frontend.'}
                                            </p>
                                        </FieldGroup>

                                        {form.data.status === 'published' && (
                                            <FieldGroup>
                                                <FieldLabel htmlFor="published_at">
                                                    Published Date & Time
                                                </FieldLabel>
                                                <Input
                                                    id="published_at"
                                                    type="datetime-local"
                                                    value={
                                                        form.data.published_at
                                                    }
                                                    onChange={(e) =>
                                                        form.setData(
                                                            'published_at',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                                <FieldError>
                                                    {form.errors.published_at}
                                                </FieldError>
                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    Set when this post should be
                                                    published. Leave as current
                                                    time to publish immediately.
                                                </p>
                                            </FieldGroup>
                                        )}
                                    </div>

                                    <FieldGroup>
                                        <div className="flex items-center space-x-2">
                                            <input
                                                type="checkbox"
                                                id="is_featured"
                                                checked={form.data.is_featured}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'is_featured',
                                                        e.target.checked,
                                                    )
                                                }
                                                className="h-4 w-4 rounded border-gray-300 text-[#6D182F] focus:ring-[#6D182F]"
                                            />
                                            <FieldLabel
                                                htmlFor="is_featured"
                                                className="cursor-pointer"
                                            >
                                                Mark as featured blog
                                            </FieldLabel>
                                        </div>
                                    </FieldGroup>
                                </CardContent>
                            </Card>

                            {/* SEO Settings */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>SEO Settings</CardTitle>
                                    <CardDescription>
                                        Optimize your blog post for search
                                        engines
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <FieldGroup>
                                        <FieldLabel htmlFor="meta_title">
                                            Meta Title
                                        </FieldLabel>
                                        <Input
                                            id="meta_title"
                                            value={form.data.meta_title}
                                            onChange={(e) =>
                                                form.setData(
                                                    'meta_title',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="SEO title (leave empty to use blog title)"
                                            maxLength={255}
                                        />
                                        <FieldError>
                                            {form.errors.meta_title}
                                        </FieldError>
                                    </FieldGroup>

                                    <FieldGroup>
                                        <FieldLabel htmlFor="meta_description">
                                            Meta Description
                                        </FieldLabel>
                                        <Textarea
                                            id="meta_description"
                                            value={form.data.meta_description}
                                            onChange={(e) =>
                                                form.setData(
                                                    'meta_description',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="SEO description"
                                            rows={3}
                                            maxLength={500}
                                        />
                                        <FieldError>
                                            {form.errors.meta_description}
                                        </FieldError>
                                        <p className="text-sm text-muted-foreground">
                                            {form.data.meta_description.length}
                                            /500 characters
                                        </p>
                                    </FieldGroup>

                                    <FieldGroup>
                                        <FieldLabel htmlFor="meta_keywords">
                                            Meta Keywords
                                        </FieldLabel>
                                        <Input
                                            id="meta_keywords"
                                            value={form.data.meta_keywords}
                                            onChange={(e) =>
                                                form.setData(
                                                    'meta_keywords',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="wine, tasting, guide (comma-separated)"
                                            maxLength={255}
                                        />
                                        <FieldError>
                                            {form.errors.meta_keywords}
                                        </FieldError>
                                    </FieldGroup>
                                </CardContent>
                            </Card>

                            {/* Actions */}
                            <div className="flex items-center justify-end gap-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    asChild
                                    disabled={form.processing}
                                >
                                    <Link href="/management/blogs">Cancel</Link>
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                    className="bg-[#6D182F] hover:bg-[#5a1426]"
                                >
                                    {form.processing
                                        ? 'Creating...'
                                        : 'Create Blog'}
                                </Button>
                            </div>
                        </div>
                    </FieldSet>
                </form>
            </div>
        </AppLayout>
    );
}
