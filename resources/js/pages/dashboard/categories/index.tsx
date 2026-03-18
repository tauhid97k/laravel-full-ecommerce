import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { PaginatedData } from '@/types/pagination';
import { Head, Link, router } from '@inertiajs/react';
import { ColumnDef } from '@tanstack/react-table';
import { ArrowLeft, Edit, MoreVertical, Plus, Trash2, Star } from 'lucide-react';
import { toast } from 'sonner';
import { useDebounceCallback } from 'usehooks-ts';

interface Category {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    meta_description: string | null;
    parent_id: number | null;
    is_active: boolean;
    is_featured: boolean;
    created_at: string;
    image_url: string | null;
    products_count: number;
    parent?: {
        id: number;
        name: string;
        slug: string;
    } | null;
}

interface Props {
    categories: PaginatedData<Category>;
    filters: {
        search: string;
        status: string;
        featured: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Categories', href: '/management/categories' },
];

export default function CategoriesIndex({ categories, filters }: Props) {
    const debouncedSearch = useDebounceCallback((value: string) => {
        router.get(
            '/management/categories',
            {
                search: value || undefined,
                status: filters.status || undefined,
                featured: filters.featured || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }, 300);

    const handleStatusChange = (value: string) => {
        router.get(
            '/management/categories',
            {
                search: filters.search || undefined,
                status: value === 'all' ? undefined : value,
                featured: filters.featured || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const handleFeaturedChange = (value: string) => {
        router.get(
            '/management/categories',
            {
                search: filters.search || undefined,
                status: filters.status || undefined,
                featured: value === 'all' ? undefined : value,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const handleToggleFeatured = (category: Category) => {
        router.put(
            `/management/categories/${category.slug}`,
            {
                name: category.name,
                description: category.description || '',
                meta_description: category.meta_description || '',
                parent_id: category.parent_id?.toString() || '',
                is_active: category.is_active,
                is_featured: !category.is_featured,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        category.is_featured
                            ? 'Category removed from featured'
                            : 'Category marked as featured'
                    );
                },
                onError: (errors) => {
                    toast.error('Failed to update featured status');
                },
            },
        );
    };

    const handleDelete = (category: Category) => {
        if (confirm(`Are you sure you want to delete "${category.name}"?`)) {
            router.delete(`/management/categories/${category.slug}`, {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Category deleted successfully');
                },
                onError: (errors) => {
                    toast.error(errors.delete || 'Failed to delete category');
                },
            });
        }
    };

    const columns: ColumnDef<Category>[] = [
        {
            accessorKey: 'name',
            header: 'Category',
            cell: ({ row }) => (
                <div className="flex items-center gap-3">
                    {row.original.image_url ? (
                        <img
                            src={row.original.image_url}
                            alt={row.original.name}
                            className="size-10 rounded-lg object-cover"
                        />
                    ) : (
                        <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                            <span className="text-sm font-medium">
                                {row.original.name.charAt(0)}
                            </span>
                        </div>
                    )}
                    <div>
                        <p className="font-medium">{row.original.name}</p>
                    </div>
                </div>
            ),
        },
        {
            accessorKey: 'parent',
            header: 'Parent',
            cell: ({ row }) => (
                <span className="text-muted-foreground">
                    {row.original.parent?.name || '-'}
                </span>
            ),
        },
        {
            accessorKey: 'products_count',
            header: 'Products',
            cell: ({ row }) => (
                <Badge variant="secondary">{row.original.products_count}</Badge>
            ),
        },
        {
            accessorKey: 'is_active',
            header: 'Status',
            cell: ({ row }) => (
                <Badge
                    variant={row.original.is_active ? 'default' : 'secondary'}
                >
                    {row.original.is_active ? 'Active' : 'Inactive'}
                </Badge>
            ),
        },
        {
            accessorKey: 'is_featured',
            header: 'Featured',
            cell: ({ row }) => (
                <div className="flex items-center gap-2">
                    <Badge
                        variant={row.original.is_featured ? 'default' : 'outline'}
                        className={row.original.is_featured ? 'bg-yellow-500 hover:bg-yellow-600' : ''}
                    >
                        <Star className={`h-3 w-3 mr-1 ${row.original.is_featured ? 'fill-white' : ''}`} />
                        {row.original.is_featured ? 'Featured' : 'Not Featured'}
                    </Badge>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleToggleFeatured(row.original)}
                        title={row.original.is_featured ? 'Remove from featured' : 'Mark as featured'}
                    >
                        <Star
                            className={`h-4 w-4 ${row.original.is_featured ? 'fill-yellow-500 text-yellow-500' : 'text-gray-400'}`}
                        />
                    </Button>
                </div>
            ),
        },
        {
            id: 'actions',
            header: 'Actions',
            cell: ({ row }) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon">
                            <MoreVertical />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                            <Link
                                href={`/management/categories/${row.original.slug}/edit`}
                            >
                                <Edit />
                                Edit
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => handleToggleFeatured(row.original)}
                        >
                            <Star className={row.original.is_featured ? 'fill-yellow-500 text-yellow-500' : ''} />
                            {row.original.is_featured ? 'Remove from Featured' : 'Mark as Featured'}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            variant="destructive"
                            onClick={() => handleDelete(row.original)}
                        >
                            <Trash2 />
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Categories" />

            <div className="flex flex-col gap-6">
                {/* Header */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/dashboard">
                            <ArrowLeft />
                        </Link>
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-2xl font-semibold">Categories</h1>
                        <p className="text-sm text-muted-foreground">
                            Manage product categories
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/management/categories/create">
                            <Plus />
                            Add Category
                        </Link>
                    </Button>
                </div>

                {/* Card Wrapper */}
                <Card>
                    <CardContent className="p-4 md:p-6">
                        {/* Filters */}
                        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center">
                            <Input
                                placeholder="Search categories..."
                                defaultValue={filters.search || ''}
                                onChange={(e) =>
                                    debouncedSearch(e.target.value)
                                }
                                className="w-full sm:max-w-sm"
                            />
                            <Select
                                value={filters.status || 'all'}
                                onValueChange={handleStatusChange}
                            >
                                <SelectTrigger className="w-full sm:w-40">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Status
                                    </SelectItem>
                                    <SelectItem value="active">
                                        Active
                                    </SelectItem>
                                    <SelectItem value="inactive">
                                        Inactive
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <Select
                                value={filters.featured || 'all'}
                                onValueChange={handleFeaturedChange}
                            >
                                <SelectTrigger className="w-full sm:w-40">
                                    <SelectValue placeholder="Featured" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Categories
                                    </SelectItem>
                                    <SelectItem value="true">
                                        Featured Only
                                    </SelectItem>
                                    <SelectItem value="false">
                                        Not Featured
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <DataTable columns={columns} data={categories.data} />
                        <Pagination
                            links={categories.links}
                            from={categories.from}
                            to={categories.to}
                            total={categories.total}
                            perPage={categories.per_page}
                            currentPath="/management/categories"
                        />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
