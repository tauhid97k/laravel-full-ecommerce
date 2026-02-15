import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import {
    ArrowLeft,
    Calendar,
    Check,
    Clock,
    Mail,
    MoreVertical,
    Phone,
    Table2,
    User,
    Users,
    XCircle,
    UserX,
    FileText,
    CreditCard,
    MapPin,
} from 'lucide-react';
import { toast } from 'sonner';

interface Table {
    id: number;
    name: string;
    location?: string;
    min_capacity: number;
    max_capacity: number;
}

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
    slot_start_time: string;
    slot_end_time: string;
    number_of_guests: number;
    status: string;
    status_color: string;
    occasion?: string;
    special_notes?: string;
    admin_notes?: string;
    source: string;
    deposit_amount?: number;
    payment_status?: string;
    can_be_modified: boolean;
    table?: {
        id: number;
        name: string;
        location?: string;
    };
    user?: {
        id: number;
        name: string;
        email: string;
    };
    order?: {
        id: number;
        order_number: string;
    };
    created_at: string;
    confirmed_at?: string;
    cancelled_at?: string;
    completed_at?: string;
}

interface Props {
    reservation: Reservation;
    tables: Table[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/management' },
    { title: 'Reservations', href: '/management/reservations' },
    { title: 'Details', href: '#' },
];

export default function ReservationShow({ reservation, tables }: Props) {
    const notesForm = useForm({
        admin_notes: reservation.admin_notes || '',
    });

    const tableForm = useForm({
        table_id: reservation.table?.id?.toString() || '',
    });

    const handleConfirm = () => {
        router.post(`/management/reservations/${reservation.id}/confirm`, {}, {
            preserveScroll: true,
            onSuccess: () => toast.success('Reservation confirmed'),
            onError: () => toast.error('Failed to confirm reservation'),
        });
    };

    const handleCancel = () => {
        if (confirm('Are you sure you want to cancel this reservation?')) {
            router.post(`/management/reservations/${reservation.id}/cancel`, {}, {
                preserveScroll: true,
                onSuccess: () => toast.success('Reservation cancelled'),
                onError: () => toast.error('Failed to cancel reservation'),
            });
        }
    };

    const handleComplete = () => {
        router.post(`/management/reservations/${reservation.id}/complete`, {}, {
            preserveScroll: true,
            onSuccess: () => toast.success('Reservation marked as completed'),
            onError: () => toast.error('Failed to complete reservation'),
        });
    };

    const handleNoShow = () => {
        router.post(`/management/reservations/${reservation.id}/no-show`, {}, {
            preserveScroll: true,
            onSuccess: () => toast.success('Reservation marked as no-show'),
            onError: () => toast.error('Failed to mark as no-show'),
        });
    };

    const handleAssignTable = (tableId: string) => {
        tableForm.setData('table_id', tableId);
        router.post(`/management/reservations/${reservation.id}/assign-table`, {
            table_id: tableId,
        }, {
            preserveScroll: true,
            onSuccess: () => toast.success('Table assigned successfully'),
            onError: () => toast.error('Failed to assign table'),
        });
    };

    const handleSaveNotes = () => {
        notesForm.post(`/management/reservations/${reservation.id}/notes`, {
            preserveScroll: true,
            onSuccess: () => toast.success('Notes saved'),
            onError: () => toast.error('Failed to save notes'),
        });
    };

    const getStatusBadge = (status: string, color: string) => {
        const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
            yellow: 'secondary',
            green: 'default',
            red: 'destructive',
            gray: 'outline',
            blue: 'default',
        };
        return <Badge variant={variants[color] || 'secondary'}>{status.replace('_', ' ').toUpperCase()}</Badge>;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Reservation ${reservation.reservation_number}`} />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="icon" asChild>
                            <Link href="/management/reservations">
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold">{reservation.reservation_number}</h1>
                            <p className="text-muted-foreground">
                                Created on {new Date(reservation.created_at).toLocaleDateString()}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {getStatusBadge(reservation.status, reservation.status_color)}

                        {reservation.can_be_modified && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" size="icon">
                                        <MoreVertical className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    {reservation.status === 'pending' && (
                                        <DropdownMenuItem onClick={handleConfirm}>
                                            <Check className="h-4 w-4 mr-2" />
                                            Confirm Reservation
                                        </DropdownMenuItem>
                                    )}
                                    {reservation.status === 'confirmed' && (
                                        <>
                                            <DropdownMenuItem onClick={handleComplete}>
                                                <Check className="h-4 w-4 mr-2" />
                                                Mark Completed
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={handleNoShow}>
                                                <UserX className="h-4 w-4 mr-2" />
                                                Mark No-Show
                                            </DropdownMenuItem>
                                        </>
                                    )}
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={handleCancel} className="text-destructive">
                                        <XCircle className="h-4 w-4 mr-2" />
                                        Cancel Reservation
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Guest Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    Guest Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1">
                                    <p className="text-sm text-muted-foreground">Full Name</p>
                                    <p className="font-medium">{reservation.full_name}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm text-muted-foreground">Email</p>
                                    <p className="font-medium flex items-center gap-2">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <a href={`mailto:${reservation.email}`} className="text-primary hover:underline">
                                            {reservation.email}
                                        </a>
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm text-muted-foreground">Phone</p>
                                    <p className="font-medium flex items-center gap-2">
                                        <Phone className="h-4 w-4 text-muted-foreground" />
                                        <a href={`tel:${reservation.phone}`} className="text-primary hover:underline">
                                            {reservation.phone}
                                        </a>
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm text-muted-foreground">Number of Guests</p>
                                    <p className="font-medium flex items-center gap-2">
                                        <Users className="h-4 w-4 text-muted-foreground" />
                                        {reservation.number_of_guests} guests
                                    </p>
                                </div>
                                {reservation.user && (
                                    <div className="space-y-1 sm:col-span-2">
                                        <p className="text-sm text-muted-foreground">Registered User</p>
                                        <p className="font-medium">
                                            {reservation.user.name} ({reservation.user.email})
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Reservation Details */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="h-5 w-5" />
                                    Reservation Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1">
                                    <p className="text-sm text-muted-foreground">Date</p>
                                    <p className="font-medium">{reservation.formatted_date}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm text-muted-foreground">Time Slot</p>
                                    <p className="font-medium flex items-center gap-2">
                                        <Clock className="h-4 w-4 text-muted-foreground" />
                                        {reservation.formatted_time_slot}
                                    </p>
                                </div>
                                {reservation.occasion && (
                                    <div className="space-y-1">
                                        <p className="text-sm text-muted-foreground">Occasion</p>
                                        <p className="font-medium capitalize">{reservation.occasion}</p>
                                    </div>
                                )}
                                <div className="space-y-1">
                                    <p className="text-sm text-muted-foreground">Source</p>
                                    <p className="font-medium capitalize">{reservation.source}</p>
                                </div>
                                {reservation.special_notes && (
                                    <div className="space-y-1 sm:col-span-2">
                                        <p className="text-sm text-muted-foreground">Special Notes from Guest</p>
                                        <p className="font-medium bg-muted p-3 rounded-md">{reservation.special_notes}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Admin Notes */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="h-5 w-5" />
                                    Admin Notes
                                </CardTitle>
                                <CardDescription>Internal notes about this reservation</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Textarea
                                    placeholder="Add internal notes..."
                                    value={notesForm.data.admin_notes}
                                    onChange={(e) => notesForm.setData('admin_notes', e.target.value)}
                                    rows={4}
                                />
                                <Button
                                    onClick={handleSaveNotes}
                                    disabled={notesForm.processing}
                                >
                                    Save Notes
                                </Button>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Table Assignment */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Table2 className="h-5 w-5" />
                                    Table Assignment
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {reservation.table ? (
                                    <div className="p-3 bg-muted rounded-md">
                                        <p className="font-medium">{reservation.table.name}</p>
                                        {reservation.table.location && (
                                            <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                                                <MapPin className="h-3 w-3" />
                                                {reservation.table.location}
                                            </p>
                                        )}
                                    </div>
                                ) : (
                                    <p className="text-muted-foreground text-sm">No table assigned</p>
                                )}

                                {reservation.can_be_modified && (
                                    <Select
                                        value={reservation.table?.id?.toString() || ''}
                                        onValueChange={handleAssignTable}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Assign a table" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {tables.map((table) => (
                                                <SelectItem key={table.id} value={table.id.toString()}>
                                                    {table.name} ({table.min_capacity}-{table.max_capacity} guests)
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            </CardContent>
                        </Card>

                        {/* Payment Info */}
                        {(reservation.deposit_amount || reservation.order) && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <CreditCard className="h-5 w-5" />
                                        Payment
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {reservation.deposit_amount && (
                                        <div className="space-y-1">
                                            <p className="text-sm text-muted-foreground">Deposit Amount</p>
                                            <p className="font-medium">
                                                KShs {(reservation.deposit_amount / 100).toLocaleString()}
                                            </p>
                                        </div>
                                    )}
                                    {reservation.payment_status && (
                                        <div className="space-y-1">
                                            <p className="text-sm text-muted-foreground">Payment Status</p>
                                            <Badge variant={reservation.payment_status === 'paid' ? 'default' : 'secondary'}>
                                                {reservation.payment_status.toUpperCase()}
                                            </Badge>
                                        </div>
                                    )}
                                    {reservation.order && (
                                        <div className="space-y-1">
                                            <p className="text-sm text-muted-foreground">Linked Order</p>
                                            <Link
                                                href={`/management/orders/${reservation.order.id}`}
                                                className="text-primary hover:underline"
                                            >
                                                {reservation.order.order_number}
                                            </Link>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        {/* Status Timeline */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Timeline</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Created</span>
                                        <span>{new Date(reservation.created_at).toLocaleString()}</span>
                                    </div>
                                    {reservation.confirmed_at && (
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Confirmed</span>
                                            <span>{new Date(reservation.confirmed_at).toLocaleString()}</span>
                                        </div>
                                    )}
                                    {reservation.completed_at && (
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Completed</span>
                                            <span>{new Date(reservation.completed_at).toLocaleString()}</span>
                                        </div>
                                    )}
                                    {reservation.cancelled_at && (
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Cancelled</span>
                                            <span>{new Date(reservation.cancelled_at).toLocaleString()}</span>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
