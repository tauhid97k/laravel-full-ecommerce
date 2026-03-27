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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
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
    ArrowLeft,
    Calendar,
    CalendarDays,
    CalendarX,
    Check,
    Clock,
    Eye,
    MoreVertical,
    Plus,
    Search,
    Settings,
    Table2,
    Users,
    UserX,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDebounceCallback } from 'usehooks-ts';

interface Reservation {
    id: number;
    reservation_number: string;
    first_name: string;
    last_name: string;
    full_name: string;
    email: string;
    phone: string;
    reservation_date: string;
    formatted_date: string;
    formatted_time_slot: string;
    number_of_guests: number;
    status: string;
    status_color: string;
    occasion?: string;
    source: string;
    table?: {
        id: number;
        name: string;
        location?: string;
    };
    created_at: string;
}

interface Statistics {
    today: {
        total: number;
        pending: number;
        confirmed: number;
        guests: number;
    };
    upcoming: {
        total: number;
        pending: number;
        confirmed: number;
    };
    this_week: number;
    this_month: number;
    total_tables: number;
    total_capacity: number;
}

interface Props {
    reservations: {
        data: Reservation[];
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
    statistics: Statistics;
    filters: {
        status: string;
        date_from: string;
        date_to: string;
        search: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/management/dashboard' },
    { title: 'Reservations', href: '/management/reservations' },
];

const statusColors: Record<string, string> = {
    pending:
        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    confirmed:
        'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    completed:
        'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    no_show: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
};

export default function ReservationsIndex({
    reservations,
    statistics,
    filters,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const [openCancelDialog, setOpenCancelDialog] = useState(false);
    const [selectedReservation, setSelectedReservation] =
        useState<Reservation | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    const debouncedSearch = useDebounceCallback((value: string) => {
        router.get(
            '/management/reservations',
            {
                search: value || undefined,
                status: filters.status || undefined,
                date_from: filters.date_from || undefined,
                date_to: filters.date_to || undefined,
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
            '/management/reservations',
            {
                search: filters.search || undefined,
                status: value === 'all' ? undefined : value,
                date_from: filters.date_from || undefined,
                date_to: filters.date_to || undefined,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleDateChange = (
        field: 'date_from' | 'date_to',
        value: string,
    ) => {
        router.get(
            '/management/reservations',
            {
                search: filters.search || undefined,
                status: filters.status || undefined,
                date_from:
                    field === 'date_from'
                        ? value || undefined
                        : filters.date_from || undefined,
                date_to:
                    field === 'date_to'
                        ? value || undefined
                        : filters.date_to || undefined,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleConfirm = (reservation: Reservation) => {
        setIsProcessing(true);
        router.post(
            `/management/reservations/${reservation.id}/confirm`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Reservation confirmed successfully');
                },
                onError: () => {
                    toast.error('Failed to confirm reservation');
                },
                onFinish: () => setIsProcessing(false),
            },
        );
    };

    const handleCancel = () => {
        if (!selectedReservation) return;
        setIsProcessing(true);
        router.post(
            `/management/reservations/${selectedReservation.id}/cancel`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Reservation cancelled');
                    setOpenCancelDialog(false);
                    setSelectedReservation(null);
                },
                onError: () => {
                    toast.error('Failed to cancel reservation');
                },
                onFinish: () => setIsProcessing(false),
            },
        );
    };

    const handleComplete = (reservation: Reservation) => {
        setIsProcessing(true);
        router.post(
            `/management/reservations/${reservation.id}/complete`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Reservation marked as completed');
                },
                onError: () => {
                    toast.error('Failed to complete reservation');
                },
                onFinish: () => setIsProcessing(false),
            },
        );
    };

    const handleNoShow = (reservation: Reservation) => {
        setIsProcessing(true);
        router.post(
            `/management/reservations/${reservation.id}/no-show`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Reservation marked as no-show');
                },
                onError: () => {
                    toast.error('Failed to update reservation');
                },
                onFinish: () => setIsProcessing(false),
            },
        );
    };

    const columns: ColumnDef<Reservation>[] = [
        {
            accessorKey: 'reservation_number',
            header: 'Reservation #',
            cell: ({ row }) => (
                <Link
                    href={`/management/reservations/${row.original.id}`}
                    className="font-medium text-primary hover:underline"
                >
                    {row.original.reservation_number}
                </Link>
            ),
        },
        {
            accessorKey: 'full_name',
            header: 'Guest',
            cell: ({ row }) => {
                const r = row.original;
                return (
                    <div>
                        <div className="font-medium">{r.full_name}</div>
                        <div className="text-xs text-muted-foreground">
                            {r.email}
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: 'reservation_date',
            header: 'Date & Time',
            cell: ({ row }) => {
                const r = row.original;
                return (
                    <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <div>
                            <div className="text-sm font-medium">
                                {r.formatted_date}
                            </div>
                            <div className="text-xs text-muted-foreground">
                                {r.formatted_time_slot}
                            </div>
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: 'number_of_guests',
            header: 'Guests',
            cell: ({ row }) => (
                <div className="flex items-center gap-1">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>{row.original.number_of_guests}</span>
                </div>
            ),
        },
        {
            accessorKey: 'table',
            header: 'Table',
            cell: ({ row }) => {
                const table = row.original.table;
                return table ? (
                    <Badge variant="outline">{table.name}</Badge>
                ) : (
                    <span className="text-sm text-muted-foreground">
                        Not assigned
                    </span>
                );
            },
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => {
                const status = row.original.status;
                return (
                    <Badge className={statusColors[status]}>
                        {status
                            .replace('_', ' ')
                            .replace(/\b\w/g, (l) => l.toUpperCase())}
                    </Badge>
                );
            },
        },
        {
            accessorKey: 'source',
            header: 'Source',
            cell: ({ row }) => (
                <span className="text-sm capitalize">
                    {row.original.source}
                </span>
            ),
        },
        {
            id: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                const r = row.original;
                const canModify = ['pending', 'confirmed'].includes(r.status);

                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                disabled={isProcessing}
                            >
                                <MoreVertical className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                                <Link href={`/management/reservations/${r.id}`}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    View Details
                                </Link>
                            </DropdownMenuItem>

                            {r.status === 'pending' && (
                                <DropdownMenuItem
                                    onClick={() => handleConfirm(r)}
                                >
                                    <Check className="mr-2 h-4 w-4" />
                                    Confirm
                                </DropdownMenuItem>
                            )}

                            {r.status === 'confirmed' && (
                                <>
                                    <DropdownMenuItem
                                        onClick={() => handleComplete(r)}
                                    >
                                        <Check className="mr-2 h-4 w-4" />
                                        Mark Completed
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() => handleNoShow(r)}
                                    >
                                        <UserX className="mr-2 h-4 w-4" />
                                        Mark No-Show
                                    </DropdownMenuItem>
                                </>
                            )}

                            {canModify && (
                                <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onClick={() => {
                                            setSelectedReservation(r);
                                            setOpenCancelDialog(true);
                                        }}
                                        className="text-destructive"
                                    >
                                        <XCircle className="mr-2 h-4 w-4" />
                                        Cancel
                                    </DropdownMenuItem>
                                </>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reservations" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/dashboard">
                            <ArrowLeft />
                        </Link>
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold">Reservations</h1>
                        <p className="text-muted-foreground">
                            Manage wine lounge table reservations
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href="/management/reservations/settings/edit">
                                <Settings className="mr-2 h-4 w-4" />
                                Settings
                            </Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href="/management/reservations/tables/manage">
                                <Table2 className="mr-2 h-4 w-4" />
                                Tables
                            </Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href="/management/reservations/blocked-dates/manage">
                                <CalendarX className="mr-2 h-4 w-4" />
                                Blocked Dates
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href="/management/reservations/create">
                                <Plus className="mr-2 h-4 w-4" />
                                New Reservation
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Today's Reservations
                            </CardTitle>
                            <CalendarDays className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {statistics.today.total}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {statistics.today.confirmed} confirmed,{' '}
                                {statistics.today.pending} pending
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Today's Guests
                            </CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {statistics.today.guests}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Expected guests today
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Upcoming
                            </CardTitle>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {statistics.upcoming.total}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {statistics.upcoming.pending} need confirmation
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Capacity
                            </CardTitle>
                            <Table2 className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {statistics.total_tables} tables
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {statistics.total_capacity} total seats
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div className="flex flex-1 flex-wrap items-center gap-4">
                                <div className="relative max-w-sm flex-1">
                                    <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        placeholder="Search reservations..."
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
                                    <SelectTrigger className="w-[150px]">
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All Status
                                        </SelectItem>
                                        <SelectItem value="pending">
                                            Pending
                                        </SelectItem>
                                        <SelectItem value="confirmed">
                                            Confirmed
                                        </SelectItem>
                                        <SelectItem value="completed">
                                            Completed
                                        </SelectItem>
                                        <SelectItem value="cancelled">
                                            Cancelled
                                        </SelectItem>
                                        <SelectItem value="no_show">
                                            No Show
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <Input
                                    type="date"
                                    placeholder="From"
                                    value={filters.date_from}
                                    onChange={(e) =>
                                        handleDateChange(
                                            'date_from',
                                            e.target.value,
                                        )
                                    }
                                    className="w-[150px]"
                                />
                                <Input
                                    type="date"
                                    placeholder="To"
                                    value={filters.date_to}
                                    onChange={(e) =>
                                        handleDateChange(
                                            'date_to',
                                            e.target.value,
                                        )
                                    }
                                    className="w-[150px]"
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Table */}
                <Card>
                    <CardContent className="p-0">
                        <DataTable columns={columns} data={reservations.data} />
                    </CardContent>
                </Card>

                {/* Pagination */}
                {reservations.last_page > 1 && (
                    <Pagination
                        links={reservations.links}
                        from={reservations.from}
                        to={reservations.to}
                        total={reservations.total}
                        perPage={reservations.per_page}
                        currentPath="/management/reservations"
                    />
                )}
            </div>

            {/* Cancel Confirmation Dialog */}
            <AlertDialog
                open={openCancelDialog}
                onOpenChange={setOpenCancelDialog}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Cancel Reservation?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will cancel the reservation for{' '}
                            <strong>{selectedReservation?.full_name}</strong> on{' '}
                            <strong>
                                {selectedReservation?.formatted_date}
                            </strong>
                            . The guest will be notified of this cancellation.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isProcessing}>
                            Keep Reservation
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleCancel}
                            disabled={isProcessing}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {isProcessing
                                ? 'Cancelling...'
                                : 'Cancel Reservation'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
