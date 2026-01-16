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
import { ArrowLeft, Edit, MoreVertical, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useDebounceCallback } from 'usehooks-ts';

interface Category {
    id: number;
    name: string;
    slug: string;
    description: string | null;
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
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Categories', href: '/dashboard/categories' },
];

export default function CategoriesIndex({ categories, filters }: Props) {
    const debouncedSearch = useDebounceCallback((value: string) => {
        router.get(
            '/dashboard/categories',
            { search: value || undefined, status: filters.status || undefined },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }, 300);

    const handleStatusChange = (value: string) => {
        router.get(
            '/dashboard/categories',
            {
                search: filters.search || undefined,
                status: value === 'all' ? undefined : value,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const handleDelete = (category: Category) => {
        if (confirm(`Are you sure you want to delete "${category.name}"?`)) {
            router.delete(`/dashboard/categories/${category.slug}`, {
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
                <Badge
                    variant={row.original.is_featured ? 'default' : 'outline'}
                >
                    {row.original.is_featured ? 'Featured' : 'Not Featured'}
                </Badge>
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
                                href={`/dashboard/categories/${row.original.slug}/edit`}
                            >
                                <Edit />
                                Edit
                            </Link>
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
                        <Link href="/dashboard/categories/create">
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
                        </div>

                        <DataTable columns={columns} data={categories.data} />
                        <Pagination
                            links={categories.links}
                            from={categories.from}
                            to={categories.to}
                            total={categories.total}
                            perPage={categories.per_page}
                            currentPath="/dashboard/categories"
                        />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
