import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
import { Head, Link, router } from '@inertiajs/react';
import { ColumnDef } from '@tanstack/react-table';
import {
    MoreVertical,
    Pencil,
    Plus,
    Search,
    Trash,
    Star,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDebounceCallback } from 'usehooks-ts';

interface Testimonial {
    id: number;
    name: string;
    text: string;
    location?: string;
    avatar?: string;
    rating: number;
    is_published: boolean;
    sort_order: number;
    created_at: string;
}

interface Props {
    testimonials: {
        data: Testimonial[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
        links: Array<{
            url: string | null;
            label: string;
            active: boolean;
        }>;
    };
    filters: {
        search: string;
        status: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Testimonials', href: '/management/testimonials' },
];

export default function TestimonialsIndex({ testimonials, filters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [selectedTestimonial, setSelectedTestimonial] = useState<Testimonial | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Debounced search
    const debouncedSearch = useDebounceCallback((value: string) => {
        router.get(
            '/management/testimonials',
            { search: value, status: filters.status },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    }, 500);

    const handleSearchChange = (value: string) => {
        setSearch(value);
        debouncedSearch(value);
    };

    const handleStatusChange = (value: string) => {
        router.get(
            '/management/testimonials',
            { search: filters.search, status: value },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const handleDelete = (testimonial: Testimonial) => {
        setSelectedTestimonial(testimonial);
        setOpenDeleteDialog(true);
    };

    const confirmDelete = () => {
        if (!selectedTestimonial) return;

        setIsDeleting(true);
        router.delete(`/management/testimonials/${selectedTestimonial.id}`, {
            onSuccess: () => {
                toast.success('Testimonial deleted successfully');
                setOpenDeleteDialog(false);
                setSelectedTestimonial(null);
            },
            onError: () => {
                toast.error('Failed to delete testimonial');
            },
            onFinish: () => {
                setIsDeleting(false);
            },
        });
    };

    // Table columns
    const columns: ColumnDef<Testimonial>[] = [
        {
            accessorKey: 'name',
            header: 'Name',
            cell: ({ row }) => (
                <div className="flex items-center gap-3">
                    {row.original.avatar ? (
                        <img
                            src={row.original.avatar}
                            alt={row.original.name}
                            className="h-10 w-10 rounded-full object-cover"
                            onError={(e) => {
                                (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${row.original.name}&background=6D182F&color=fff`;
                            }}
                        />
                    ) : (
                        <div className="h-10 w-10 rounded-full bg-[#6D182F] flex items-center justify-center text-white font-semibold">
                            {row.original.name.charAt(0).toUpperCase()}
                        </div>
                    )}
                    <div>
                        <div className="font-medium">{row.original.name}</div>
                        {row.original.location && (
                            <div className="text-sm text-muted-foreground">
                                {row.original.location}
                            </div>
                        )}
                    </div>
                </div>
            ),
        },
        {
            accessorKey: 'text',
            header: 'Testimonial',
            cell: ({ row }) => (
                <div className="max-w-md">
                    <p className="text-sm line-clamp-2">{row.original.text}</p>
                </div>
            ),
        },
        {
            accessorKey: 'rating',
            header: 'Rating',
            cell: ({ row }) => (
                <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                        <Star
                            key={i}
                            className={`h-4 w-4 ${
                                i < row.original.rating
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-gray-300'
                            }`}
                        />
                    ))}
                </div>
            ),
        },
        {
            accessorKey: 'is_published',
            header: 'Status',
            cell: ({ row }) => (
                <Badge variant={row.original.is_published ? 'default' : 'secondary'}>
                    {row.original.is_published ? 'Published' : 'Draft'}
                </Badge>
            ),
        },
        {
            accessorKey: 'sort_order',
            header: 'Order',
            cell: ({ row }) => (
                <span className="text-sm text-muted-foreground">
                    {row.original.sort_order}
                </span>
            ),
        },
        {
            id: 'actions',
            cell: ({ row }) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                            <Link href={`/management/testimonials/${row.original.id}/edit`}>
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => handleDelete(row.original)}
                            className="text-destructive"
                        >
                            <Trash className="mr-2 h-4 w-4" />
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Testimonials" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Testimonials</h1>
                        <p className="text-muted-foreground">
                            Manage customer testimonials displayed on the homepage
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/management/testimonials/create">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Testimonial
                        </Link>
                    </Button>
                </div>

                {/* Filters */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div className="flex flex-1 items-center gap-4">
                                <div className="relative flex-1 max-w-sm">
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        placeholder="Search testimonials..."
                                        value={search}
                                        onChange={(e) => handleSearchChange(e.target.value)}
                                        className="pl-9"
                                    />
                                </div>
                                <Select
                                    value={filters.status || 'all'}
                                    onValueChange={handleStatusChange}
                                >
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="Filter by status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="published">Published</SelectItem>
                                        <SelectItem value="draft">Draft</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Table */}
                <Card>
                    <CardContent className="p-0">
                        <DataTable columns={columns} data={testimonials.data} />
                    </CardContent>
                </Card>

                {/* Pagination */}
                {testimonials.last_page > 1 && (
                    <Pagination
                        links={testimonials.links}
                        from={testimonials.from}
                        to={testimonials.to}
                        total={testimonials.total}
                        perPage={testimonials.per_page}
                        currentPath="/management/testimonials"
                    />
                )}
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={openDeleteDialog} onOpenChange={setOpenDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the testimonial from{' '}
                            <strong>{selectedTestimonial?.name}</strong>. This action cannot be
                            undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmDelete}
                            disabled={isDeleting}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {isDeleting ? 'Deleting...' : 'Delete'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}

