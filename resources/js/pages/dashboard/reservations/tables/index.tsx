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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Table2, Trash, Users } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface ReservationTable {
    id: number;
    name: string;
    location: string | null;
    min_capacity: number;
    max_capacity: number;
    description: string | null;
    is_active: boolean;
    sort_order: number;
    upcoming_reservations_count: number;
}

interface Props {
    tables: ReservationTable[];
    totalCapacity: number;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/management/dashboard' },
    { title: 'Reservations', href: '/management/reservations' },
    { title: 'Tables', href: '/management/reservations/tables/manage' },
];

export default function TablesIndex({ tables, totalCapacity }: Props) {
    const [openCreateDialog, setOpenCreateDialog] = useState(false);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [selectedTable, setSelectedTable] = useState<ReservationTable | null>(null);

    const createForm = useForm({
        name: '',
        location: '',
        min_capacity: 1,
        max_capacity: 4,
        description: '',
        is_active: true,
        sort_order: tables.length + 1,
    });

    const editForm = useForm({
        name: '',
        location: '',
        min_capacity: 1,
        max_capacity: 4,
        description: '',
        is_active: true,
        sort_order: 0,
    });

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post('/management/reservations/tables', {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Table created successfully');
                setOpenCreateDialog(false);
                createForm.reset();
            },
            onError: () => {
                toast.error('Failed to create table');
            },
        });
    };

    const handleEdit = (table: ReservationTable) => {
        setSelectedTable(table);
        editForm.setData({
            name: table.name,
            location: table.location || '',
            min_capacity: table.min_capacity,
            max_capacity: table.max_capacity,
            description: table.description || '',
            is_active: table.is_active,
            sort_order: table.sort_order,
        });
        setOpenEditDialog(true);
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTable) return;

        editForm.put(`/management/reservations/tables/${selectedTable.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Table updated successfully');
                setOpenEditDialog(false);
                setSelectedTable(null);
            },
            onError: () => {
                toast.error('Failed to update table');
            },
        });
    };

    const handleDelete = () => {
        if (!selectedTable) return;

        router.delete(`/management/reservations/tables/${selectedTable.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Table deleted successfully');
                setOpenDeleteDialog(false);
                setSelectedTable(null);
            },
            onError: () => {
                toast.error('Cannot delete table with upcoming reservations');
            },
        });
    };

    const handleToggleStatus = (table: ReservationTable) => {
        router.post(`/management/reservations/tables/${table.id}/toggle-status`, {}, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(`Table ${table.is_active ? 'deactivated' : 'activated'}`);
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Tables" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Tables</h1>
                        <p className="text-muted-foreground">
                            Manage wine lounge tables and their capacity
                        </p>
                    </div>
                    <Button onClick={() => setOpenCreateDialog(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Table
                    </Button>
                </div>

                {/* Summary Card */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-8">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Tables</p>
                                <p className="text-2xl font-bold">{tables.length}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Active Tables</p>
                                <p className="text-2xl font-bold">{tables.filter(t => t.is_active).length}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Total Capacity</p>
                                <p className="text-2xl font-bold">{totalCapacity} seats</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Tables Grid */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {tables.map((table) => (
                        <Card key={table.id} className={!table.is_active ? 'opacity-60' : ''}>
                            <CardHeader className="pb-3">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-primary/10 rounded-lg">
                                            <Table2 className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                            <CardTitle className="text-lg">{table.name}</CardTitle>
                                            {table.location && (
                                                <CardDescription>{table.location}</CardDescription>
                                            )}
                                        </div>
                                    </div>
                                    <Badge variant={table.is_active ? 'default' : 'secondary'}>
                                        {table.is_active ? 'Active' : 'Inactive'}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-4 text-sm">
                                    <div className="flex items-center gap-1">
                                        <Users className="h-4 w-4 text-muted-foreground" />
                                        <span>{table.min_capacity} - {table.max_capacity} guests</span>
                                    </div>
                                </div>
                                
                                {table.description && (
                                    <p className="text-sm text-muted-foreground">{table.description}</p>
                                )}

                                {table.upcoming_reservations_count > 0 && (
                                    <p className="text-sm text-primary">
                                        {table.upcoming_reservations_count} upcoming reservation(s)
                                    </p>
                                )}

                                <div className="flex items-center justify-between pt-2 border-t">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-muted-foreground">Active</span>
                                        <Switch
                                            checked={table.is_active}
                                            onCheckedChange={() => handleToggleStatus(table)}
                                        />
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleEdit(table)}
                                        >
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => {
                                                setSelectedTable(table);
                                                setOpenDeleteDialog(true);
                                            }}
                                            disabled={table.upcoming_reservations_count > 0}
                                        >
                                            <Trash className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {tables.length === 0 && (
                    <Card>
                        <CardContent className="py-12 text-center">
                            <Table2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                            <h3 className="text-lg font-semibold">No tables yet</h3>
                            <p className="text-muted-foreground mb-4">
                                Add your first table to start accepting reservations
                            </p>
                            <Button onClick={() => setOpenCreateDialog(true)}>
                                <Plus className="mr-2 h-4 w-4" />
                                Add Table
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Create Table Dialog */}
            <Dialog open={openCreateDialog} onOpenChange={setOpenCreateDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add New Table</DialogTitle>
                        <DialogDescription>
                            Create a new table for the wine lounge
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreate}>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="create-name">Table Name</Label>
                                <Input
                                    id="create-name"
                                    placeholder="e.g., Table 1, VIP Booth"
                                    value={createForm.data.name}
                                    onChange={(e) => createForm.setData('name', e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="create-location">Location (optional)</Label>
                                <Input
                                    id="create-location"
                                    placeholder="e.g., Main Hall, Terrace"
                                    value={createForm.data.location}
                                    onChange={(e) => createForm.setData('location', e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="create-min">Min Capacity</Label>
                                    <Input
                                        id="create-min"
                                        type="number"
                                        min="1"
                                        value={createForm.data.min_capacity}
                                        onChange={(e) => createForm.setData('min_capacity', parseInt(e.target.value))}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="create-max">Max Capacity</Label>
                                    <Input
                                        id="create-max"
                                        type="number"
                                        min="1"
                                        value={createForm.data.max_capacity}
                                        onChange={(e) => createForm.setData('max_capacity', parseInt(e.target.value))}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="create-description">Description (optional)</Label>
                                <Textarea
                                    id="create-description"
                                    placeholder="Additional details about this table..."
                                    value={createForm.data.description}
                                    onChange={(e) => createForm.setData('description', e.target.value)}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setOpenCreateDialog(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={createForm.processing}>
                                {createForm.processing ? 'Creating...' : 'Create Table'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Table Dialog */}
            <Dialog open={openEditDialog} onOpenChange={setOpenEditDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Table</DialogTitle>
                        <DialogDescription>
                            Update table details
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleUpdate}>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-name">Table Name</Label>
                                <Input
                                    id="edit-name"
                                    value={editForm.data.name}
                                    onChange={(e) => editForm.setData('name', e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-location">Location (optional)</Label>
                                <Input
                                    id="edit-location"
                                    value={editForm.data.location}
                                    onChange={(e) => editForm.setData('location', e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="edit-min">Min Capacity</Label>
                                    <Input
                                        id="edit-min"
                                        type="number"
                                        min="1"
                                        value={editForm.data.min_capacity}
                                        onChange={(e) => editForm.setData('min_capacity', parseInt(e.target.value))}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="edit-max">Max Capacity</Label>
                                    <Input
                                        id="edit-max"
                                        type="number"
                                        min="1"
                                        value={editForm.data.max_capacity}
                                        onChange={(e) => editForm.setData('max_capacity', parseInt(e.target.value))}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-description">Description (optional)</Label>
                                <Textarea
                                    id="edit-description"
                                    value={editForm.data.description}
                                    onChange={(e) => editForm.setData('description', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-sort">Sort Order</Label>
                                <Input
                                    id="edit-sort"
                                    type="number"
                                    min="0"
                                    value={editForm.data.sort_order}
                                    onChange={(e) => editForm.setData('sort_order', parseInt(e.target.value))}
                                />
                            </div>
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

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={openDeleteDialog} onOpenChange={setOpenDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Table?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete <strong>{selectedTable?.name}</strong>.
                            This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
