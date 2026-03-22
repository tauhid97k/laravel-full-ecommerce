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
    Calendar,
    MapPin,
    MoreVertical,
    Pencil,
    Plus,
    Search,
    Trash,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDebounceCallback } from 'usehooks-ts';

interface Event {
    id: number;
    title: string;
    slug: string;
    event_date: string;
    start_time: string;
    end_time: string;
    location: string;
    venue?: string;
    price_per_ticket: number;
    formatted_price_per_ticket: string;
    max_capacity?: number;
    available_tickets?: number;
    status: string;
    is_featured: boolean;
    featured_image_url?: string;
    created_at: string;
}

interface Props {
    events: {
        data: Event[];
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
        featured: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Events', href: '/management/events' },
];

const statusColors: Record<string, string> = {
    draft: 'secondary',
    published: 'default',
    cancelled: 'destructive',
    completed: 'outline',
};

export default function EventsIndex({ events, filters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Debounced search
    const debouncedSearch = useDebounceCallback((value: string) => {
        router.get(
            '/management/events',
            {
                search: value || undefined,
                status: filters.status || undefined,
                featured: filters.featured || undefined,
                page: 1,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }, 300);

    const handleSearchChange = (value: string) => {
        setSearch(value);
        debouncedSearch(value);
    };

    const handleStatusChange = (value: string) => {
        router.get(
            '/management/events',
            {
                search: filters.search || undefined,
                status: value === 'all' ? undefined : value,
                featured: filters.featured || undefined,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleFeaturedChange = (value: string) => {
        router.get(
            '/management/events',
            {
                search: filters.search || undefined,
                status: filters.status || undefined,
                featured: value === 'all' ? undefined : value,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleDelete = async () => {
        if (!selectedEvent) return;

        setIsDeleting(true);
        try {
            router.delete(`/management/events/${selectedEvent.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Event deleted successfully');
                    setOpenDeleteDialog(false);
                    setSelectedEvent(null);
                },
                onError: () => {
                    toast.error('Failed to delete event');
                },
            });
        } finally {
            setIsDeleting(false);
        }
    };

    const columns: ColumnDef<Event>[] = [
        {
            accessorKey: 'featured_image_url',
            header: 'Image',
            cell: ({ row }) => {
                const event = row.original;
                return (
                    <div className="h-16 w-16 overflow-hidden rounded bg-gray-100">
                        {event.featured_image_url ? (
                            <img
                                src={event.featured_image_url}
                                alt={event.title}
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
                const event = row.original;
                return (
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href={`/management/events/${event.id}/edit`}
                            className="font-medium hover:text-[#6D182F]"
                        >
                            {event.title}
                        </Link>
                        {event.is_featured && (
                            <Badge variant="default" className="ml-2">
                                Featured
                            </Badge>
                        )}
                    </div>
                );
            },
        },
        {
            accessorKey: 'event_date',
            header: 'Date & Time',
            cell: ({ row }) => {
                const event = row.original;
                const date = new Date(event.event_date);
                return (
                    <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <div>
                            <div className="text-sm font-medium">
                                {date.toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                })}
                            </div>
                            <div className="text-xs text-muted-foreground">
                                {event.start_time} - {event.end_time}
                            </div>
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: 'location',
            header: 'Location',
            cell: ({ row }) => {
                const event = row.original;
                return (
                    <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">
                            {event.venue || event.location}
                        </span>
                    </div>
                );
            },
        },
        {
            accessorKey: 'formatted_price_per_ticket',
            header: 'Price',
            cell: ({ row }) => (
                <span className="font-medium">
                    {row.original.formatted_price_per_ticket}
                </span>
            ),
        },
        {
            accessorKey: 'available_tickets',
            header: 'Tickets',
            cell: ({ row }) => {
                const event = row.original;
                return (
                    <div className="text-sm">
                        <span className="font-medium">
                            {event.available_tickets || 0}
                        </span>
                        {event.max_capacity && (
                            <span className="text-muted-foreground">
                                {' '}
                                / {event.max_capacity}
                            </span>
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
            id: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                const event = row.original;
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
                                    href={`/events/${event.slug}`}
                                    target="_blank"
                                >
                                    <Calendar className="mr-2 h-4 w-4" />
                                    View
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link
                                    href={`/management/events/${event.id}/edit`}
                                >
                                    <Pencil className="mr-2 h-4 w-4" />
                                    Edit
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => {
                                    setSelectedEvent(event);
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
            <Head title="Events" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/dashboard">
                            <ArrowLeft />
                        </Link>
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold">Events</h1>
                        <p className="text-muted-foreground">
                            Manage wine tasting events and masterclasses
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/management/events/create">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Event
                        </Link>
                    </Button>
                </div>

                {/* Filters */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div className="flex flex-1 items-center gap-4">
                                <div className="relative max-w-sm flex-1">
                                    <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        placeholder="Search events..."
                                        value={search}
                                        onChange={(e) =>
                                            handleSearchChange(e.target.value)
                                        }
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
                                        <SelectItem value="all">
                                            All Status
                                        </SelectItem>
                                        <SelectItem value="draft">
                                            Draft
                                        </SelectItem>
                                        <SelectItem value="published">
                                            Published
                                        </SelectItem>
                                        <SelectItem value="cancelled">
                                            Cancelled
                                        </SelectItem>
                                        <SelectItem value="completed">
                                            Completed
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <Select
                                    value={filters.featured || 'all'}
                                    onValueChange={handleFeaturedChange}
                                >
                                    <SelectTrigger className="w-[150px]">
                                        <SelectValue placeholder="Featured" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All Events
                                        </SelectItem>
                                        <SelectItem value="true">
                                            Featured
                                        </SelectItem>
                                        <SelectItem value="false">
                                            Not Featured
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Table */}
                <Card>
                    <CardContent className="p-0">
                        <DataTable columns={columns} data={events.data} />
                    </CardContent>
                </Card>

                {/* Pagination */}
                {events.last_page > 1 && (
                    <Pagination
                        links={events.links}
                        from={events.from}
                        to={events.to}
                        total={events.total}
                        perPage={events.per_page}
                        currentPath="/management/events"
                    />
                )}
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog
                open={openDeleteDialog}
                onOpenChange={setOpenDeleteDialog}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the event{' '}
                            <strong>{selectedEvent?.title}</strong>. This action
                            cannot be undone.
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
