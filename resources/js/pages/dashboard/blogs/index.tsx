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
import { NoImage } from '@/components/ui/no-image';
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
    ArrowLeft,
    Eye,
    MoreVertical,
    Pencil,
    Plus,
    Search,
    Trash,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDebounceCallback } from 'usehooks-ts';

interface Blog {
    id: number;
    title: string;
    slug: string;
    excerpt?: string;
    featured_image?: string;
    featured_image_url?: string;
    status: string;
    is_featured: boolean;
    views_count: number;
    published_date?: string;
}

interface Author {
    id: number;
    name: string;
}

interface Props {
    blogs: {
        data: Blog[];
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
    authors?: Author[];
    isAdmin?: boolean;
    filters: {
        search: string;
        status: string;
        author?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Blogs', href: '/management/blogs' },
];

const statusColors: Record<string, string> = {
    draft: 'secondary',
    published: 'default',
    archived: 'outline',
};

export default function BlogsIndex({
    blogs,
    authors,
    isAdmin = false,
    filters,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Debounced search
    const debouncedSearch = useDebounceCallback((value: string) => {
        router.get(
            '/management/blogs',
            {
                search: value || undefined,
                status: filters.status || undefined,
                page: 1,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }, 300);

    const handleDelete = async () => {
        if (!selectedBlog) return;

        setIsDeleting(true);
        try {
            router.delete(`/management/blogs/${selectedBlog.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Blog deleted successfully');
                    setOpenDeleteDialog(false);
                    setSelectedBlog(null);
                },
                onError: () => {
                    toast.error('Failed to delete blog');
                },
            });
        } finally {
            setIsDeleting(false);
        }
    };

    const columns: ColumnDef<Blog>[] = [
        {
            accessorKey: 'featured_image_url',
            header: 'Image',
            cell: ({ row }) => {
                const blog = row.original;
                const imageUrl = blog.featured_image_url || blog.featured_image;
                return (
                    <div className="h-16 w-16 overflow-hidden rounded bg-gray-100">
                        {imageUrl ? (
                            <img
                                src={imageUrl}
                                alt={blog.title}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full items-center justify-center">
                                <NoImage className="h-8 w-8 text-gray-400" />
                            </div>
                        )}
                    </div>
                );
            },
        },
        {
            accessorKey: 'title',
            header: 'Title',
            cell: ({ row }) => {
                const blog = row.original;
                return (
                    <div>
                        <Link
                            href={`/management/blogs/${blog.id}/edit`}
                            className="font-medium hover:text-[#6D182F]"
                        >
                            {blog.title}
                        </Link>
                        {blog.is_featured && (
                            <Badge variant="default" className="ml-2">
                                Featured
                            </Badge>
                        )}
                    </div>
                );
            },
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => {
                const status = row.original.status;
                return (
                    <Badge variant={statusColors[status] as any}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                    </Badge>
                );
            },
        },
        {
            accessorKey: 'views_count',
            header: 'Views',
            cell: ({ row }) => {
                return (
                    <div className="flex items-center gap-1">
                        <Eye className="h-4 w-4 text-gray-400" />
                        <span>{row.original.views_count}</span>
                    </div>
                );
            },
        },
        {
            accessorKey: 'published_date',
            header: 'Published',
            cell: ({ row }) => {
                return row.original.published_date || '-';
            },
        },
        ...(isAdmin
            ? [
                  {
                      accessorKey: 'author_name',
                      header: 'Author',
                      cell: ({ row }) => {
                          return row.original.author_name || 'Unknown';
                      },
                  },
              ]
            : []),
        {
            id: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                const blog = row.original;
                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                                <Link
                                    href={`/blogs/${blog.slug}`}
                                    target="_blank"
                                >
                                    <Eye className="mr-2 h-4 w-4" />
                                    View
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link
                                    href={`/management/blogs/${blog.id}/edit`}
                                >
                                    <Pencil className="mr-2 h-4 w-4" />
                                    Edit
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => {
                                    setSelectedBlog(blog);
                                    setOpenDeleteDialog(true);
                                }}
                                className="text-destructive"
                            >
                                <Trash className="mr-2 h-4 w-4" />
                                Delete
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Blogs" />

            <div className="flex flex-col gap-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/dashboard">
                            <ArrowLeft />
                        </Link>
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-2xl font-semibold">Blogs</h1>
                        <p className="text-muted-foreground">
                            {isAdmin
                                ? 'Manage all blog posts (all authors)'
                                : 'Manage your blog posts'}
                        </p>
                        {isAdmin && (
                            <p className="mt-1 text-sm text-muted-foreground">
                                Note: Frontend shows only published blogs from
                                all authors
                            </p>
                        )}
                    </div>
                    <Button asChild>
                        <Link href="/management/blogs/create">
                            <Plus className="mr-2 h-4 w-4" />
                            Create Blog
                        </Link>
                    </Button>
                </div>

                {/* Filters */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex flex-col gap-4 sm:flex-row">
                            <div className="relative flex-1">
                                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                                <Input
                                    placeholder="Search blogs..."
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        debouncedSearch(e.target.value);
                                    }}
                                    className="pl-10"
                                />
                            </div>
                            <Select
                                value={filters.status || 'all'}
                                onValueChange={(value) => {
                                    router.get(
                                        '/management/blogs',
                                        {
                                            search: filters.search || undefined,
                                            status:
                                                value === 'all'
                                                    ? undefined
                                                    : value,
                                            author: filters.author || undefined,
                                            page: 1,
                                        },
                                        {
                                            preserveState: true,
                                            preserveScroll: true,
                                        },
                                    );
                                }}
                            >
                                <SelectTrigger className="w-full sm:w-[180px]">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Status
                                    </SelectItem>
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="published">
                                        Published
                                    </SelectItem>
                                    <SelectItem value="archived">
                                        Archived
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            {isAdmin && authors && (
                                <Select
                                    value={filters.author || 'all'}
                                    onValueChange={(value) => {
                                        router.get(
                                            '/management/blogs',
                                            {
                                                search:
                                                    filters.search || undefined,
                                                status:
                                                    filters.status || undefined,
                                                author:
                                                    value === 'all'
                                                        ? undefined
                                                        : value,
                                                page: 1,
                                            },
                                            {
                                                preserveState: true,
                                                preserveScroll: true,
                                            },
                                        );
                                    }}
                                >
                                    <SelectTrigger className="w-full sm:w-[180px]">
                                        <SelectValue placeholder="Author" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All Authors
                                        </SelectItem>
                                        {authors.map((author) => (
                                            <SelectItem
                                                key={author.id}
                                                value={author.id.toString()}
                                            >
                                                {author.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Table */}
                <Card>
                    <CardContent className="p-0">
                        <DataTable columns={columns} data={blogs.data} />
                    </CardContent>
                </Card>

                {/* Pagination */}
                {blogs.last_page > 1 && (
                    <Pagination
                        links={blogs.links}
                        from={blogs.from}
                        to={blogs.to}
                        total={blogs.total}
                        perPage={blogs.per_page}
                        currentPath="/management/blogs"
                    />
                )}
            </div>

            {/* Delete Dialog */}
            <AlertDialog
                open={openDeleteDialog}
                onOpenChange={setOpenDeleteDialog}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Blog</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete "
                            {selectedBlog?.title}"? This action cannot be
                            undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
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
