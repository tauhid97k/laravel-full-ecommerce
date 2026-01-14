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
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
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
import { Head, router, useForm } from '@inertiajs/react';
import { ColumnDef } from '@tanstack/react-table';
import { ArrowLeft, MoreVertical, Pencil, Plus, Trash, MapPin } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDebounceCallback } from 'usehooks-ts';

interface ShippingZone {
    id: number;
    name: string;
    country: string;
    cities: string[];
    areas: string[];
    charge: number;
    charge_in_ksh: number;
    formatted_charge: string;
    free_shipping_threshold: number | null;
    free_shipping_threshold_in_ksh: number | null;
    is_active: boolean;
    sort_order: number;
    description: string | null;
    created_at: string;
    updated_at: string;
}

interface Props {
    zones: ShippingZone[];
    filters: {
        search: string;
        status: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Shipping Zones', href: '/dashboard/shipping-zones' },
];

export default function ShippingZonesIndex({ zones, filters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [openCreateDialog, setOpenCreateDialog] = useState(false);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [selectedZone, setSelectedZone] = useState<ShippingZone | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [citiesInput, setCitiesInput] = useState('');
    const [areasInput, setAreasInput] = useState('');

    // Create form
    const createForm = useForm<{
        name: string;
        country: string;
        cities: string[];
        areas: string[];
        charge: string;
        free_shipping_threshold: string;
        is_active: boolean;
        sort_order: string;
        description: string;
    }>({
        name: '',
        country: 'Kenya',
        cities: [],
        areas: [],
        charge: '0',
        free_shipping_threshold: '',
        is_active: true,
        sort_order: '0',
        description: '',
    });

    // Edit form
    const editForm = useForm<{
        name: string;
        country: string;
        cities: string[];
        areas: string[];
        charge: string;
        free_shipping_threshold: string;
        is_active: boolean;
        sort_order: string;
        description: string;
        _method: string;
    }>({
        name: '',
        country: 'Kenya',
        cities: [],
        areas: [],
        charge: '0',
        free_shipping_threshold: '',
        is_active: true,
        sort_order: '0',
        description: '',
        _method: 'PUT',
    });

    // Debounced search
    const debouncedSearch = useDebounceCallback((value: string) => {
        router.get(
            '/dashboard/shipping-zones',
            { search: value || undefined, status: filters.status || undefined },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }, 300);

    const handleSearchChange = (value: string) => {
        setSearch(value);
        debouncedSearch(value);
    };

    const handleStatusChange = (value: string) => {
        router.get(
            '/dashboard/shipping-zones',
            {
                search: filters.search || undefined,
                status: value === 'all' ? undefined : value,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    // Open Edit Dialog
    const openEdit = (zone: ShippingZone) => {
        setSelectedZone(zone);
        setCitiesInput(zone.cities.join(', '));
        setAreasInput(zone.areas.join(', '));
        editForm.setData({
            name: zone.name,
            country: zone.country,
            cities: zone.cities,
            areas: zone.areas,
            charge: zone.charge_in_ksh.toString(),
            free_shipping_threshold: zone.free_shipping_threshold_in_ksh?.toString() || '',
            is_active: zone.is_active,
            sort_order: zone.sort_order.toString(),
            description: zone.description || '',
            _method: 'PUT',
        });
        setOpenEditDialog(true);
    };

    // Open Delete Dialog
    const openDelete = (zone: ShippingZone) => {
        setSelectedZone(zone);
        setOpenDeleteDialog(true);
    };

    // Handle Cities Input
    const handleCitiesChange = (value: string, form: typeof createForm | typeof editForm) => {
        setCitiesInput(value);
        const cities = value
            .split(',')
            .map(c => c.trim())
            .filter(c => c.length > 0);
        form.setData('cities', cities);
    };

    // Handle Areas Input
    const handleAreasChange = (value: string, form: typeof createForm | typeof editForm) => {
        setAreasInput(value);
        const areas = value
            .split(',')
            .map(a => a.trim())
            .filter(a => a.length > 0);
        form.setData('areas', areas);
    };

    // Handle Create
    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post('/dashboard/shipping-zones', {
            onSuccess: () => {
                toast.success('Shipping zone created successfully');
                setOpenCreateDialog(false);
                createForm.reset();
                setCitiesInput('');
                setAreasInput('');
            },
            onError: () => {
                toast.error('Failed to create shipping zone');
            },
        });
    };

    // Handle Edit
    const handleEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedZone) return;

        editForm.post(`/dashboard/shipping-zones/${selectedZone.id}`, {
            onSuccess: () => {
                toast.success('Shipping zone updated successfully');
                setOpenEditDialog(false);
                setSelectedZone(null);
            },
            onError: () => {
                toast.error('Failed to update shipping zone');
            },
        });
    };

    // Handle Delete
    const handleDelete = () => {
        if (!selectedZone) return;

        setIsDeleting(true);
        router.delete(`/dashboard/shipping-zones/${selectedZone.id}`, {
            onSuccess: () => {
                toast.success('Shipping zone deleted successfully');
                setOpenDeleteDialog(false);
                setSelectedZone(null);
            },
            onError: (errors) => {
                const message = errors.delete || 'Failed to delete shipping zone';
                toast.error(message);
                setOpenDeleteDialog(false);
            },
            onFinish: () => {
                setIsDeleting(false);
            },
        });
    };

    // Table columns
    const columns: ColumnDef<ShippingZone>[] = [
        {
            accessorKey: 'name',
            header: 'Zone Name',
            cell: ({ row }) => (
                <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <div>
                        <div className="font-medium">{row.original.name}</div>
                        <div className="text-xs text-muted-foreground">
                            {row.original.country}
                        </div>
                    </div>
                </div>
            ),
        },
        {
            accessorKey: 'cities',
            header: 'Cities',
            cell: ({ row }) => (
                <div className="max-w-xs">
                    {row.original.cities && row.original.cities.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                            {row.original.cities.slice(0, 3).map((city, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                    {city}
                                </Badge>
                            ))}
                            {row.original.cities.length > 3 && (
                                <Badge variant="secondary" className="text-xs">
                                    +{row.original.cities.length - 3}
                                </Badge>
                            )}
                        </div>
                    ) : (
                        <span className="text-muted-foreground text-sm">All cities</span>
                    )}
                </div>
            ),
        },
        {
            accessorKey: 'charge',
            header: 'Shipping Charge',
            cell: ({ row }) => (
                <div>
                    <div className="font-medium">{row.original.formatted_charge}</div>
                    {row.original.free_shipping_threshold_in_ksh && (
                        <div className="text-xs text-muted-foreground">
                            Free over KShs {row.original.free_shipping_threshold_in_ksh.toFixed(0)}
                        </div>
                    )}
                </div>
            ),
        },
        {
            accessorKey: 'is_active',
            header: 'Status',
            cell: ({ row }) => (
                <Badge variant={row.original.is_active ? 'default' : 'secondary'}>
                    {row.original.is_active ? 'Active' : 'Inactive'}
                </Badge>
            ),
        },
        {
            accessorKey: 'sort_order',
            header: 'Order',
            cell: ({ row }) => (
                <span className="text-muted-foreground">{row.original.sort_order}</span>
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
                        <DropdownMenuItem onClick={() => openEdit(row.original)}>
                            <Pencil />
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            variant="destructive"
                            onClick={() => openDelete(row.original)}
                        >
                            <Trash />
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Shipping Zones" />

            <div className="flex flex-col gap-6">
                {/* Header */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                    <Button variant="outline" size="icon" asChild>
                        <a href="/dashboard">
                            <ArrowLeft />
                        </a>
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-2xl font-semibold">Shipping Zones</h1>
                        <p className="text-sm text-muted-foreground">
                            Manage shipping charges by location
                        </p>
                    </div>
                    <Button onClick={() => setOpenCreateDialog(true)}>
                        <Plus />
                        Add Shipping Zone
                    </Button>
                </div>

                {/* Card Wrapper */}
                <Card>
                    <CardContent className="p-4 md:p-6">
                        {/* Filters */}
                        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center">
                            <Input
                                placeholder="Search shipping zones..."
                                value={search}
                                type="search"
                                onChange={(e) => handleSearchChange(e.target.value)}
                                className="max-w-sm"
                            />
                            <Select
                                value={filters.status || 'all'}
                                onValueChange={handleStatusChange}
                            >
                                <SelectTrigger className="w-full sm:w-40">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Table */}
                        <DataTable columns={columns} data={zones} />

                        {zones.length === 0 && (
                            <div className="py-12 text-center text-muted-foreground">
                                No shipping zones found. Create your first shipping zone to get started.
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Create Dialog */}
            <Dialog open={openCreateDialog} onOpenChange={setOpenCreateDialog}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Add Shipping Zone</DialogTitle>
                        <DialogDescription>
                            Create a new shipping zone with location-based charges.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreate}>
                        <FieldGroup>
                            <Field data-invalid={!!createForm.errors.name}>
                                <FieldLabel>
                                    Zone Name <span className="text-destructive">*</span>
                                </FieldLabel>
                                <Input
                                    value={createForm.data.name}
                                    onChange={(e) =>
                                        createForm.setData('name', e.target.value)
                                    }
                                    placeholder="e.g., Nairobi, Mombasa, Countrywide"
                                />
                                {createForm.errors.name && (
                                    <FieldError>{createForm.errors.name}</FieldError>
                                )}
                            </Field>

                            <Field data-invalid={!!createForm.errors.country}>
                                <FieldLabel>
                                    Country <span className="text-destructive">*</span>
                                </FieldLabel>
                                <Input
                                    value={createForm.data.country}
                                    onChange={(e) =>
                                        createForm.setData('country', e.target.value)
                                    }
                                    placeholder="e.g., Kenya"
                                />
                                {createForm.errors.country && (
                                    <FieldError>{createForm.errors.country}</FieldError>
                                )}
                            </Field>

                            <Field data-invalid={!!createForm.errors.cities}>
                                <FieldLabel>Cities (Optional)</FieldLabel>
                                <Input
                                    value={citiesInput}
                                    onChange={(e) => handleCitiesChange(e.target.value, createForm)}
                                    placeholder="Comma-separated: Nairobi, Mombasa, Kisumu"
                                />
                                <p className="text-xs text-muted-foreground mt-1">
                                    Leave empty to cover all cities in the country
                                </p>
                                {createForm.errors.cities && (
                                    <FieldError>{createForm.errors.cities}</FieldError>
                                )}
                            </Field>

                            <Field data-invalid={!!createForm.errors.areas}>
                                <FieldLabel>Areas/Neighborhoods (Optional)</FieldLabel>
                                <Input
                                    value={areasInput}
                                    onChange={(e) => handleAreasChange(e.target.value, createForm)}
                                    placeholder="Comma-separated: Westlands, Karen, Lavington"
                                />
                                <p className="text-xs text-muted-foreground mt-1">
                                    Specific areas within cities (optional)
                                </p>
                                {createForm.errors.areas && (
                                    <FieldError>{createForm.errors.areas}</FieldError>
                                )}
                            </Field>

                            <div className="grid grid-cols-2 gap-4">
                                <Field data-invalid={!!createForm.errors.charge}>
                                    <FieldLabel>
                                        Shipping Charge (KShs){' '}
                                        <span className="text-destructive">*</span>
                                    </FieldLabel>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={createForm.data.charge}
                                        onChange={(e) =>
                                            createForm.setData('charge', e.target.value)
                                        }
                                        placeholder="0.00"
                                    />
                                    {createForm.errors.charge && (
                                        <FieldError>{createForm.errors.charge}</FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={!!createForm.errors.free_shipping_threshold}>
                                    <FieldLabel>Free Shipping Threshold (KShs)</FieldLabel>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={createForm.data.free_shipping_threshold}
                                        onChange={(e) =>
                                            createForm.setData(
                                                'free_shipping_threshold',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Leave empty for no free shipping"
                                    />
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Order amount for free shipping
                                    </p>
                                </Field>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <Field data-invalid={!!createForm.errors.sort_order}>
                                    <FieldLabel>Sort Order</FieldLabel>
                                    <Input
                                        type="number"
                                        min="0"
                                        value={createForm.data.sort_order}
                                        onChange={(e) =>
                                            createForm.setData('sort_order', e.target.value)
                                        }
                                    />
                                </Field>

                                <div className="space-y-4 pt-6">
                                    <div className="flex items-center gap-2">
                                        <Switch
                                            checked={createForm.data.is_active}
                                            onCheckedChange={(checked) =>
                                                createForm.setData('is_active', checked)
                                            }
                                        />
                                        <span className="text-sm">Active</span>
                                    </div>
                                </div>
                            </div>

                            <Field data-invalid={!!createForm.errors.description}>
                                <FieldLabel>Description (Optional)</FieldLabel>
                                <Textarea
                                    value={createForm.data.description}
                                    onChange={(e) =>
                                        createForm.setData('description', e.target.value)
                                    }
                                    placeholder="Additional notes about this shipping zone..."
                                    rows={2}
                                />
                            </Field>
                        </FieldGroup>

                        <DialogFooter className="mt-6">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpenCreateDialog(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" isLoading={createForm.processing}>
                                Create
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={openEditDialog} onOpenChange={setOpenEditDialog}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Shipping Zone</DialogTitle>
                        <DialogDescription>
                            Update shipping zone details.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleEdit}>
                        <FieldGroup>
                            <Field data-invalid={!!editForm.errors.name}>
                                <FieldLabel>
                                    Zone Name <span className="text-destructive">*</span>
                                </FieldLabel>
                                <Input
                                    value={editForm.data.name}
                                    onChange={(e) => editForm.setData('name', e.target.value)}
                                    placeholder="e.g., Nairobi, Mombasa, Countrywide"
                                />
                                {editForm.errors.name && (
                                    <FieldError>{editForm.errors.name}</FieldError>
                                )}
                            </Field>

                            <Field data-invalid={!!editForm.errors.country}>
                                <FieldLabel>
                                    Country <span className="text-destructive">*</span>
                                </FieldLabel>
                                <Input
                                    value={editForm.data.country}
                                    onChange={(e) => editForm.setData('country', e.target.value)}
                                    placeholder="e.g., Kenya"
                                />
                                {editForm.errors.country && (
                                    <FieldError>{editForm.errors.country}</FieldError>
                                )}
                            </Field>

                            <Field data-invalid={!!editForm.errors.cities}>
                                <FieldLabel>Cities (Optional)</FieldLabel>
                                <Input
                                    value={citiesInput}
                                    onChange={(e) => handleCitiesChange(e.target.value, editForm)}
                                    placeholder="Comma-separated: Nairobi, Mombasa, Kisumu"
                                />
                                <p className="text-xs text-muted-foreground mt-1">
                                    Leave empty to cover all cities in the country
                                </p>
                                {editForm.errors.cities && (
                                    <FieldError>{editForm.errors.cities}</FieldError>
                                )}
                            </Field>

                            <Field data-invalid={!!editForm.errors.areas}>
                                <FieldLabel>Areas/Neighborhoods (Optional)</FieldLabel>
                                <Input
                                    value={areasInput}
                                    onChange={(e) => handleAreasChange(e.target.value, editForm)}
                                    placeholder="Comma-separated: Westlands, Karen, Lavington"
                                />
                                <p className="text-xs text-muted-foreground mt-1">
                                    Specific areas within cities (optional)
                                </p>
                                {editForm.errors.areas && (
                                    <FieldError>{editForm.errors.areas}</FieldError>
                                )}
                            </Field>

                            <div className="grid grid-cols-2 gap-4">
                                <Field data-invalid={!!editForm.errors.charge}>
                                    <FieldLabel>
                                        Shipping Charge (KShs){' '}
                                        <span className="text-destructive">*</span>
                                    </FieldLabel>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={editForm.data.charge}
                                        onChange={(e) => editForm.setData('charge', e.target.value)}
                                        placeholder="0.00"
                                    />
                                    {editForm.errors.charge && (
                                        <FieldError>{editForm.errors.charge}</FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={!!editForm.errors.free_shipping_threshold}>
                                    <FieldLabel>Free Shipping Threshold (KShs)</FieldLabel>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={editForm.data.free_shipping_threshold}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'free_shipping_threshold',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Leave empty for no free shipping"
                                    />
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Order amount for free shipping
                                    </p>
                                </Field>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <Field data-invalid={!!editForm.errors.sort_order}>
                                    <FieldLabel>Sort Order</FieldLabel>
                                    <Input
                                        type="number"
                                        min="0"
                                        value={editForm.data.sort_order}
                                        onChange={(e) =>
                                            editForm.setData('sort_order', e.target.value)
                                        }
                                    />
                                </Field>

                                <div className="space-y-4 pt-6">
                                    <div className="flex items-center gap-2">
                                        <Switch
                                            checked={editForm.data.is_active}
                                            onCheckedChange={(checked) =>
                                                editForm.setData('is_active', checked)
                                            }
                                        />
                                        <span className="text-sm">Active</span>
                                    </div>
                                </div>
                            </div>

                            <Field data-invalid={!!editForm.errors.description}>
                                <FieldLabel>Description (Optional)</FieldLabel>
                                <Textarea
                                    value={editForm.data.description}
                                    onChange={(e) =>
                                        editForm.setData('description', e.target.value)
                                    }
                                    placeholder="Additional notes about this shipping zone..."
                                    rows={2}
                                />
                            </Field>
                        </FieldGroup>

                        <DialogFooter className="mt-6">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpenEditDialog(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" isLoading={editForm.processing}>
                                Update
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Dialog */}
            <AlertDialog open={openDeleteDialog} onOpenChange={setOpenDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Shipping Zone</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete "{selectedZone?.name}"? This action
                            cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            isLoading={isDeleting}
                            variant="destructive"
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
