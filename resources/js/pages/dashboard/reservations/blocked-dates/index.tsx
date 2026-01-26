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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { CalendarX, Pencil, Plus, Trash } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface BlockedDate {
    id: number;
    blocked_date: string;
    reason: string | null;
    is_full_day: boolean;
    blocked_from: string | null;
    blocked_until: string | null;
}

interface Props {
    blockedDates: {
        data: BlockedDate[];
        current_page: number;
        last_page: number;
        total: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/management/dashboard' },
    { title: 'Reservations', href: '/management/reservations' },
    { title: 'Blocked Dates', href: '/management/reservations/blocked-dates/manage' },
];

export default function BlockedDatesIndex({ blockedDates }: Props) {
    const [openCreateDialog, setOpenCreateDialog] = useState(false);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [selectedDate, setSelectedDate] = useState<BlockedDate | null>(null);

    const createForm = useForm({
        blocked_date: '',
        reason: '',
        is_full_day: true,
        blocked_from: '10:00',
        blocked_until: '22:00',
    });

    const editForm = useForm({
        blocked_date: '',
        reason: '',
        is_full_day: true,
        blocked_from: '10:00',
        blocked_until: '22:00',
    });

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post('/management/reservations/blocked-dates', {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Date blocked successfully');
                setOpenCreateDialog(false);
                createForm.reset();
            },
            onError: (errors) => {
                if (errors.blocked_date) {
                    toast.error(errors.blocked_date);
                } else {
                    toast.error('Failed to block date');
                }
            },
        });
    };

    const handleEdit = (blockedDate: BlockedDate) => {
        setSelectedDate(blockedDate);
        editForm.setData({
            blocked_date: blockedDate.blocked_date,
            reason: blockedDate.reason || '',
            is_full_day: blockedDate.is_full_day,
            blocked_from: blockedDate.blocked_from || '10:00',
            blocked_until: blockedDate.blocked_until || '22:00',
        });
        setOpenEditDialog(true);
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedDate) return;

        editForm.put(`/management/reservations/blocked-dates/${selectedDate.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Blocked date updated');
                setOpenEditDialog(false);
                setSelectedDate(null);
            },
            onError: () => {
                toast.error('Failed to update blocked date');
            },
        });
    };

    const handleDelete = () => {
        if (!selectedDate) return;

        router.delete(`/management/reservations/blocked-dates/${selectedDate.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Blocked date removed');
                setOpenDeleteDialog(false);
                setSelectedDate(null);
            },
            onError: () => {
                toast.error('Failed to remove blocked date');
            },
        });
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const today = new Date().toISOString().split('T')[0];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Blocked Dates" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Blocked Dates</h1>
                        <p className="text-muted-foreground">
                            Block dates when reservations are not available (holidays, maintenance, etc.)
                        </p>
                    </div>
                    <Button onClick={() => setOpenCreateDialog(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        Block Date
                    </Button>
                </div>

                {/* Table */}
                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Reason</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Time Range</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {blockedDates.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-12">
                                            <CalendarX className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                                            <h3 className="text-lg font-semibold">No blocked dates</h3>
                                            <p className="text-muted-foreground mb-4">
                                                All dates are available for reservations
                                            </p>
                                            <Button onClick={() => setOpenCreateDialog(true)}>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Block a Date
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    blockedDates.data.map((date) => (
                                        <TableRow key={date.id}>
                                            <TableCell className="font-medium">
                                                {formatDate(date.blocked_date)}
                                            </TableCell>
                                            <TableCell>
                                                {date.reason || <span className="text-muted-foreground">-</span>}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={date.is_full_day ? 'default' : 'secondary'}>
                                                    {date.is_full_day ? 'Full Day' : 'Partial'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {date.is_full_day ? (
                                                    <span className="text-muted-foreground">All day</span>
                                                ) : (
                                                    <span>{date.blocked_from} - {date.blocked_until}</span>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleEdit(date)}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => {
                                                            setSelectedDate(date);
                                                            setOpenDeleteDialog(true);
                                                        }}
                                                    >
                                                        <Trash className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

            {/* Create Dialog */}
            <Dialog open={openCreateDialog} onOpenChange={setOpenCreateDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Block a Date</DialogTitle>
                        <DialogDescription>
                            Block a date to prevent reservations
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreate}>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="create-date">Date</Label>
                                <Input
                                    id="create-date"
                                    type="date"
                                    min={today}
                                    value={createForm.data.blocked_date}
                                    onChange={(e) => createForm.setData('blocked_date', e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="create-reason">Reason (optional)</Label>
                                <Input
                                    id="create-reason"
                                    placeholder="e.g., Holiday, Private Event, Maintenance"
                                    value={createForm.data.reason}
                                    onChange={(e) => createForm.setData('reason', e.target.value)}
                                />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Full Day</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Block the entire day
                                    </p>
                                </div>
                                <Switch
                                    checked={createForm.data.is_full_day}
                                    onCheckedChange={(checked) => createForm.setData('is_full_day', checked)}
                                />
                            </div>

                            {!createForm.data.is_full_day && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="create-from">From</Label>
                                        <Input
                                            id="create-from"
                                            type="time"
                                            value={createForm.data.blocked_from}
                                            onChange={(e) => createForm.setData('blocked_from', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="create-until">Until</Label>
                                        <Input
                                            id="create-until"
                                            type="time"
                                            value={createForm.data.blocked_until}
                                            onChange={(e) => createForm.setData('blocked_until', e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setOpenCreateDialog(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={createForm.processing}>
                                {createForm.processing ? 'Blocking...' : 'Block Date'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={openEditDialog} onOpenChange={setOpenEditDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Blocked Date</DialogTitle>
                        <DialogDescription>
                            Update the blocked date details
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleUpdate}>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-date">Date</Label>
                                <Input
                                    id="edit-date"
                                    type="date"
                                    value={editForm.data.blocked_date}
                                    onChange={(e) => editForm.setData('blocked_date', e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-reason">Reason (optional)</Label>
                                <Input
                                    id="edit-reason"
                                    placeholder="e.g., Holiday, Private Event, Maintenance"
                                    value={editForm.data.reason}
                                    onChange={(e) => editForm.setData('reason', e.target.value)}
                                />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label>Full Day</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Block the entire day
                                    </p>
                                </div>
                                <Switch
                                    checked={editForm.data.is_full_day}
                                    onCheckedChange={(checked) => editForm.setData('is_full_day', checked)}
                                />
                            </div>

                            {!editForm.data.is_full_day && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="edit-from">From</Label>
                                        <Input
                                            id="edit-from"
                                            type="time"
                                            value={editForm.data.blocked_from}
                                            onChange={(e) => editForm.setData('blocked_from', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="edit-until">Until</Label>
                                        <Input
                                            id="edit-until"
                                            type="time"
                                            value={editForm.data.blocked_until}
                                            onChange={(e) => editForm.setData('blocked_until', e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setOpenEditDialog(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={editForm.processing}>
                                {editForm.processing ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <AlertDialog open={openDeleteDialog} onOpenChange={setOpenDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Remove Blocked Date?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will allow reservations on{' '}
                            <strong>{selectedDate && formatDate(selectedDate.blocked_date)}</strong>.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete}>
                            Remove
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
