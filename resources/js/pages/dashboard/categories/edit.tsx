import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Info, Loader2, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';

interface Category {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    meta_description: string | null;
    parent_id: number | null;
    is_active: boolean;
    is_featured: boolean;
    show_in_under_shop_menu: boolean;
    image_url: string | null;
}

interface Props {
    category: Category;
    categories: { id: number; name: string }[];
}

export default function CategoriesEdit({ category, categories }: Props) {
    const [imagePreview, setImagePreview] = useState<string | null>(
        category.image_url,
    );
    const fileInputRef = useRef<HTMLInputElement>(null);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Categories', href: '/management/categories' },
        { title: 'Edit', href: `/management/categories/${category.slug}/edit` },
    ];

    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        name: category.name,
        description: category.description || '',
        meta_description: category.meta_description || '',
        parent_id: category.parent_id?.toString() || '',
        is_active: category.is_active,
        is_featured: category.is_featured || false,
        show_in_under_shop_menu: category.show_in_under_shop_menu || false,
        image: null as File | null,
        remove_image: false,
    });

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('image', file);
            setData('remove_image', false);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        setData('image', null);
        setData('remove_image', true);
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/management/categories/${category.slug}`, {
            forceFormData: true,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${category.name}`} />

            <div className="flex flex-col gap-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/management/categories">
                            <ArrowLeft />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-semibold">
                            Edit Category
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Update category details
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="grid gap-6 lg:grid-cols-3">
                        {/* Main Content */}
                        <div className="lg:col-span-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Category Details</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <FieldGroup>
                                        <Field>
                                            <FieldLabel>Name *</FieldLabel>
                                            <Input
                                                id="name"
                                                value={data.name}
                                                onChange={(e) =>
                                                    setData(
                                                        'name',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Category name"
                                            />
                                            {errors.name && (
                                                <p className="text-sm text-destructive">
                                                    {errors.name}
                                                </p>
                                            )}
                                        </Field>
                                    </FieldGroup>

                                    <FieldGroup>
                                        <Field>
                                            <FieldLabel>Description</FieldLabel>
                                            <Textarea
                                                id="description"
                                                value={data.description}
                                                onChange={(e) =>
                                                    setData(
                                                        'description',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Category description..."
                                                rows={4}
                                            />
                                            {errors.description && (
                                                <p className="text-sm text-destructive">
                                                    {errors.description}
                                                </p>
                                            )}
                                        </Field>
                                    </FieldGroup>

                                    <FieldGroup>
                                        <Field>
                                            <FieldLabel>
                                                Meta Description
                                            </FieldLabel>
                                            <Textarea
                                                id="meta_description"
                                                value={data.meta_description}
                                                onChange={(e) =>
                                                    setData(
                                                        'meta_description',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="SEO meta description (max 160 characters)"
                                                rows={2}
                                                maxLength={160}
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                {data.meta_description.length}
                                                /160 characters
                                            </p>
                                            {errors.meta_description && (
                                                <p className="text-sm text-destructive">
                                                    {errors.meta_description}
                                                </p>
                                            )}
                                        </Field>
                                    </FieldGroup>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Settings</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <FieldGroup>
                                        <Field>
                                            <FieldLabel>
                                                Parent Category
                                            </FieldLabel>
                                            <Select
                                                value={data.parent_id || 'none'}
                                                onValueChange={(value) =>
                                                    setData(
                                                        'parent_id',
                                                        value === 'none'
                                                            ? ''
                                                            : value,
                                                    )
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select parent" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">
                                                        None
                                                    </SelectItem>
                                                    {categories.map((cat) => (
                                                        <SelectItem
                                                            key={cat.id}
                                                            value={cat.id.toString()}
                                                        >
                                                            {cat.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.parent_id && (
                                                <p className="text-sm text-destructive">
                                                    {errors.parent_id}
                                                </p>
                                            )}
                                        </Field>
                                    </FieldGroup>

                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="is_active">
                                            Active
                                        </Label>
                                        <Switch
                                            id="is_active"
                                            checked={data.is_active}
                                            onCheckedChange={(checked) =>
                                                setData('is_active', checked)
                                            }
                                        />
                                    </div>

                                    {!data.parent_id && (
                                        <div className="rounded-md border border-dashed p-3 space-y-3">
                                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                <Info className="size-3.5 shrink-0" />
                                                <span>Only one display option can be active at a time.</span>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <Label htmlFor="is_featured" className="font-medium">
                                                        Show in Main Menu
                                                    </Label>
                                                    <p className="text-xs text-muted-foreground">
                                                        Appears as a top-level nav item
                                                    </p>
                                                </div>
                                                <Switch
                                                    id="is_featured"
                                                    checked={data.is_featured}
                                                    onCheckedChange={(checked) => {
                                                        setData('is_featured', checked);
                                                        if (checked) setData('show_in_under_shop_menu', false);
                                                    }}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <Label htmlFor="show_in_under_shop_menu" className="font-medium">
                                                        Show under Shop Menu
                                                    </Label>
                                                    <p className="text-xs text-muted-foreground">
                                                        Appears as a group in Shop dropdown
                                                    </p>
                                                </div>
                                                <Switch
                                                    id="show_in_under_shop_menu"
                                                    checked={data.show_in_under_shop_menu}
                                                    onCheckedChange={(checked) => {
                                                        setData('show_in_under_shop_menu', checked);
                                                        if (checked) setData('is_featured', false);
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Image</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {imagePreview ? (
                                            <div className="relative">
                                                <img
                                                    src={imagePreview}
                                                    alt="Preview"
                                                    className="w-full rounded-lg object-cover"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="destructive"
                                                    size="icon"
                                                    className="absolute top-2 right-2"
                                                    onClick={handleRemoveImage}
                                                >
                                                    <X className="size-4" />
                                                </Button>
                                            </div>
                                        ) : (
                                            <div
                                                className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors hover:border-primary"
                                                onClick={() =>
                                                    fileInputRef.current?.click()
                                                }
                                            >
                                                <Upload className="mb-2 size-8 text-muted-foreground" />
                                                <p className="text-sm text-muted-foreground">
                                                    Click to upload image
                                                </p>
                                            </div>
                                        )}
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="hidden"
                                            onChange={handleImageChange}
                                        />
                                        {errors.image && (
                                            <p className="text-sm text-destructive">
                                                {errors.image}
                                            </p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={processing}
                            >
                                {processing && (
                                    <Loader2 className="mr-2 size-4 animate-spin" />
                                )}
                                Update Category
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
