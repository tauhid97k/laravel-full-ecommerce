import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ProductImageUploader } from '@/components/ui/product-image-uploader';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

interface Product {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    amount: number;
    status: string;
    sort_order: number;
    featured_image_url: string | null;
    image_urls: string[];
}

interface Props {
    product: Product;
}

export default function GiftCardProductEdit({ product }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/management/dashboard' },
        { title: 'Gift Card Products', href: '/management/gift-cards/products' },
        { title: 'Edit', href: `/management/gift-cards/products/${product.slug}/edit` },
    ];

    const form = useForm<{
        images: File[];
        name: string;
        slug: string;
        description: string;
        amount: string;
        status: string;
        sort_order: number;
    }>({
        images: [],
        name: product.name,
        slug: product.slug,
        description: product.description || '',
        amount: product.amount.toString(),
        status: product.status,
        sort_order: product.sort_order,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(`/management/gift-cards/products/${product.slug}?_method=PUT`, {
            forceFormData: true,
            onSuccess: () => {
                toast.success('Gift card product updated successfully');
                router.visit('/management/gift-cards/products');
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${product.name}`} />

            <div className="flex flex-col gap-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold">Edit Gift Card Product</h1>
                    <Button variant="outline" asChild>
                        <Link href="/management/gift-cards/products">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Go Back
                        </Link>
                    </Button>
                </div>

                <form onSubmit={handleSubmit}>
                    <fieldset disabled={form.processing} className="flex flex-col gap-6">
                        {/* Gift Card Images */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Gift Card Image</CardTitle>
                                <CardDescription>
                                    Upload new images to replace current ones. The first image will be the featured image.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {/* Show current image if exists */}
                                {product.featured_image_url && form.data.images.length === 0 && (
                                    <div className="mb-4">
                                        <p className="text-sm text-muted-foreground mb-2">Current Image:</p>
                                        <img
                                            src={product.featured_image_url}
                                            alt={product.name}
                                            className="w-32 h-32 object-cover rounded-lg border"
                                        />
                                    </div>
                                )}
                                <ProductImageUploader
                                    value={form.data.images}
                                    onChange={(files) => form.setData('images', files)}
                                    maxFiles={6}
                                    error={form.errors.images}
                                />
                            </CardContent>
                        </Card>

                        {/* Two Column Grid */}
                        <div className="grid gap-6 lg:grid-cols-3">
                            {/* Left Column - Main Info */}
                            <div className="flex flex-col gap-6 lg:col-span-2">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Gift Card Information</CardTitle>
                                        <CardDescription>
                                            Basic details about the gift card product
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <FieldGroup>
                                            {/* Name */}
                                            <Field data-invalid={!!form.errors.name}>
                                                <FieldLabel htmlFor="name">
                                                    Gift Card Name <span className="text-destructive">*</span>
                                                </FieldLabel>
                                                <Input
                                                    id="name"
                                                    value={form.data.name}
                                                    onChange={(e) => form.setData('name', e.target.value)}
                                                    placeholder="e.g., KShs 1,000 Gift Card"
                                                />
                                                <FieldError>{form.errors.name}</FieldError>
                                            </Field>

                                            {/* Slug */}
                                            <Field data-invalid={!!form.errors.slug}>
                                                <FieldLabel htmlFor="slug">Slug</FieldLabel>
                                                <Input
                                                    id="slug"
                                                    value={form.data.slug}
                                                    onChange={(e) => form.setData('slug', e.target.value)}
                                                />
                                                <FieldError>{form.errors.slug}</FieldError>
                                            </Field>

                                            {/* Amount */}
                                            <Field data-invalid={!!form.errors.amount}>
                                                <FieldLabel htmlFor="amount">
                                                    Amount (KShs) <span className="text-destructive">*</span>
                                                </FieldLabel>
                                                <Input
                                                    id="amount"
                                                    type="number"
                                                    min="1"
                                                    step="0.01"
                                                    value={form.data.amount}
                                                    onChange={(e) => form.setData('amount', e.target.value)}
                                                    placeholder="1000"
                                                />
                                                <FieldError>{form.errors.amount}</FieldError>
                                            </Field>

                                            {/* Description */}
                                            <Field data-invalid={!!form.errors.description}>
                                                <FieldLabel htmlFor="description">Description</FieldLabel>
                                                <RichTextEditor
                                                    value={form.data.description}
                                                    onChange={(value) => form.setData('description', value)}
                                                    placeholder="Enter gift card description..."
                                                    uploadContext="gift-cards"
                                                    error={form.errors.description}
                                                />
                                                <FieldError>{form.errors.description}</FieldError>
                                            </Field>
                                        </FieldGroup>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Right Column - Settings */}
                            <div className="flex flex-col gap-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Settings</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <FieldGroup>
                                            {/* Status */}
                                            <Field data-invalid={!!form.errors.status}>
                                                <FieldLabel htmlFor="status">Status</FieldLabel>
                                                <Select
                                                    value={form.data.status}
                                                    onValueChange={(value) => form.setData('status', value)}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="draft">Draft</SelectItem>
                                                        <SelectItem value="published">Published</SelectItem>
                                                        <SelectItem value="archived">Archived</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FieldError>{form.errors.status}</FieldError>
                                            </Field>

                                            {/* Sort Order */}
                                            <Field data-invalid={!!form.errors.sort_order}>
                                                <FieldLabel htmlFor="sort_order">Sort Order</FieldLabel>
                                                <Input
                                                    id="sort_order"
                                                    type="number"
                                                    min="0"
                                                    value={form.data.sort_order}
                                                    onChange={(e) => form.setData('sort_order', parseInt(e.target.value) || 0)}
                                                />
                                                <FieldError>{form.errors.sort_order}</FieldError>
                                            </Field>
                                        </FieldGroup>
                                    </CardContent>
                                </Card>

                                {/* Actions */}
                                <Card>
                                    <CardContent className="pt-6">
                                        <div className="flex flex-col gap-3">
                                            <Button type="submit" disabled={form.processing} className="w-full">
                                                {form.processing ? 'Saving...' : 'Save Changes'}
                                            </Button>
                                            <Button type="button" variant="outline" asChild className="w-full">
                                                <Link href="/management/gift-cards/products">Cancel</Link>
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </fieldset>
                </form>
            </div>
        </AppLayout>
    );
}
