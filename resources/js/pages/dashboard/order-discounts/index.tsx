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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { Eye, EyeOff, Gift, Pencil, Plus, Trash2, Percent } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface OrderDiscount {
    id: number;
    order_number: number;
    discount_percentage: string;
    title: string | null;
    description: string | null;
    icon: string | null;
    color: string | null;
    is_active: boolean;
    created_at: string;
}

interface Props {
    discounts: OrderDiscount[];
    offersVisible: boolean;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Order Discounts', href: '/management/order-discounts' },
];

const defaultColors = [
    { name: 'Red', value: 'bg-red-500' },
    { name: 'Blue', value: 'bg-blue-500' },
    { name: 'Green', value: 'bg-green-500' },
    { name: 'Purple', value: 'bg-purple-500' },
    { name: 'Orange', value: 'bg-orange-500' },
    { name: 'Pink', value: 'bg-pink-500' },
];

export default function OrderDiscountsIndex({ discounts, offersVisible }: Props) {
    const [isVisible, setIsVisible] = useState(offersVisible);
    const [openDialog, setOpenDialog] = useState(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [editingDiscount, setEditingDiscount] = useState<OrderDiscount | null>(null);
    const [deletingDiscount, setDeletingDiscount] = useState<OrderDiscount | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        order_number: 1,
        discount_percentage: '',
        title: '',
        description: '',
        icon: 'gift',
        color: 'bg-red-500',
        is_active: true,
    });

    const resetForm = () => {
        setFormData({
            order_number: 1,
            discount_percentage: '',
            title: '',
            description: '',
            icon: 'gift',
            color: 'bg-red-500',
            is_active: true,
        });
        setEditingDiscount(null);
    };

    const handleOpenCreate = () => {
        resetForm();
        setOpenDialog(true);
    };

    const handleOpenEdit = (discount: OrderDiscount) => {
        setEditingDiscount(discount);
        setFormData({
            order_number: discount.order_number,
            discount_percentage: discount.discount_percentage,
            title: discount.title || '',
            description: discount.description || '',
            icon: discount.icon || 'gift',
            color: discount.color || 'bg-red-500',
            is_active: discount.is_active,
        });
        setOpenDialog(true);
    };

    const handleSubmit = async () => {
        if (!formData.discount_percentage || parseFloat(formData.discount_percentage) <= 0) {
            toast.error('Please enter a valid discount percentage');
            return;
        }

        setIsSubmitting(true);

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            const url = editingDiscount
                ? `/management/order-discounts/${editingDiscount.id}`
                : '/management/order-discounts';
            const method = editingDiscount ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken || '',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (data.success) {
                toast.success(data.message);
                setOpenDialog(false);
                resetForm();
                router.reload();
            } else {
                toast.error(data.message || 'Failed to save discount');
            }
        } catch {
            toast.error('An error occurred while saving');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!deletingDiscount) return;

        setIsSubmitting(true);

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

            const response = await fetch(`/management/order-discounts/${deletingDiscount.id}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': csrfToken || '',
                    'Accept': 'application/json',
                },
            });

            const data = await response.json();

            if (data.success) {
                toast.success(data.message);
                setOpenDeleteDialog(false);
                setDeletingDiscount(null);
                router.reload();
            } else {
                toast.error(data.message || 'Failed to delete discount');
            }
        } catch {
            toast.error('An error occurred while deleting');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleToggleVisibility = async () => {
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

            const response = await fetch('/management/order-discounts/toggle-visibility', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken || '',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ visible: !isVisible }),
            });

            const data = await response.json();

            if (data.success) {
                setIsVisible(!isVisible);
                toast.success(data.message);
            } else {
                toast.error(data.message || 'Failed to toggle visibility');
            }
        } catch {
            toast.error('An error occurred');
        }
    };

    const getOrdinal = (n: number) => {
        const s = ['th', 'st', 'nd', 'rd'];
        const v = n % 100;
        return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Order Discounts" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Order Discounts</h1>
                        <p className="text-muted-foreground">
                            Configure discounts for customers based on their order number
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">
                                {isVisible ? 'Visible' : 'Hidden'}
                            </span>
                            <Switch
                                checked={isVisible}
                                onCheckedChange={handleToggleVisibility}
                            />
                            {isVisible ? (
                                <Eye className="h-4 w-4 text-green-600" />
                            ) : (
                                <EyeOff className="h-4 w-4 text-gray-400" />
                            )}
                        </div>
                        <Button onClick={handleOpenCreate}>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Discount
                        </Button>
                    </div>
                </div>

                {/* Discount Cards */}
                {discounts.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12">
                            <Gift className="h-12 w-12 text-muted-foreground mb-4" />
                            <h3 className="text-lg font-medium">No discounts configured</h3>
                            <p className="text-muted-foreground text-center mt-1 mb-4">
                                Add your first order discount to encourage repeat customers
                            </p>
                            <Button onClick={handleOpenCreate}>
                                <Plus className="mr-2 h-4 w-4" />
                                Add Discount
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {discounts.map((discount) => (
                            <Card key={discount.id} className={`relative overflow-hidden ${!discount.is_active ? 'opacity-60' : ''}`}>
                                <div className={`absolute top-0 left-0 right-0 h-1 ${discount.color || 'bg-primary'}`} />
                                <CardHeader className="pb-2">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className={`p-2 rounded-lg ${discount.color || 'bg-primary'} text-white`}>
                                                <Percent className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <CardTitle className="text-lg">
                                                    {discount.title || `${getOrdinal(discount.order_number)} Order`}
                                                </CardTitle>
                                                <CardDescription>
                                                    {getOrdinal(discount.order_number)} order discount
                                                </CardDescription>
                                            </div>
                                        </div>
                                        <Badge variant={discount.is_active ? 'default' : 'secondary'}>
                                            {discount.is_active ? 'Active' : 'Inactive'}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <div className="text-3xl font-bold text-primary">
                                            {discount.discount_percentage}% OFF
                                        </div>
                                        {discount.description && (
                                            <p className="text-sm text-muted-foreground">
                                                {discount.description}
                                            </p>
                                        )}
                                        <div className="flex items-center gap-2 pt-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleOpenEdit(discount)}
                                            >
                                                <Pencil className="mr-1 h-3 w-3" />
                                                Edit
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="text-red-600 hover:text-red-700"
                                                onClick={() => {
                                                    setDeletingDiscount(discount);
                                                    setOpenDeleteDialog(true);
                                                }}
                                            >
                                                <Trash2 className="mr-1 h-3 w-3" />
                                                Delete
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Info Card */}
                <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="pt-6">
                        <h3 className="font-medium text-blue-900 mb-2">How it works</h3>
                        <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                            <li>Configure discount percentages for each order number (1st, 2nd, 3rd, etc.)</li>
                            <li>Discounts are automatically applied at checkout based on customer's order history</li>
                            <li>Toggle visibility to show/hide the offers section on the homepage</li>
                            <li>Inactive discounts won't be applied but will remain configured</li>
                        </ul>
                    </CardContent>
                </Card>
            </div>

            {/* Create/Edit Dialog */}
            <Dialog open={openDialog} onOpenChange={setOpenDialog}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {editingDiscount ? 'Edit Discount' : 'Add New Discount'}
                        </DialogTitle>
                        <DialogDescription>
                            Configure the discount for a specific order number
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="order_number">Order Number</Label>
                                <Input
                                    id="order_number"
                                    type="number"
                                    min="1"
                                    value={formData.order_number}
                                    onChange={(e) => setFormData({ ...formData, order_number: parseInt(e.target.value) || 1 })}
                                    placeholder="1"
                                />
                                <p className="text-xs text-muted-foreground">
                                    {getOrdinal(formData.order_number)} order
                                </p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="discount_percentage">Discount %</Label>
                                <Input
                                    id="discount_percentage"
                                    type="number"
                                    min="0"
                                    max="100"
                                    step="0.01"
                                    value={formData.discount_percentage}
                                    onChange={(e) => setFormData({ ...formData, discount_percentage: e.target.value })}
                                    placeholder="10"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="title">Title (Optional)</Label>
                            <Input
                                id="title"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                placeholder="First Order Special"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description (Optional)</Label>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Get 10% off on your first order!"
                                rows={2}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Card Color</Label>
                            <div className="flex gap-2 flex-wrap">
                                {defaultColors.map((color) => (
                                    <button
                                        key={color.value}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, color: color.value })}
                                        className={`w-8 h-8 rounded-full ${color.value} ${
                                            formData.color === color.value
                                                ? 'ring-2 ring-offset-2 ring-primary'
                                                : ''
                                        }`}
                                        title={color.name}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <Label htmlFor="is_active">Active</Label>
                            <Switch
                                id="is_active"
                                checked={formData.is_active}
                                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setOpenDialog(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSubmit} disabled={isSubmitting}>
                            {isSubmitting ? 'Saving...' : editingDiscount ? 'Update' : 'Create'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <AlertDialog open={openDeleteDialog} onOpenChange={setOpenDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Discount</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete the {deletingDiscount ? getOrdinal(deletingDiscount.order_number) : ''} order discount?
                            This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            {isSubmitting ? 'Deleting...' : 'Delete'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
