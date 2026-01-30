import { Head, router, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Plus,
    Edit,
    Trash2,
    Gift,
    Truck,
    Wine,
    Percent,
    Tag,
    Sparkles,
    Star,
    Heart,
    Clock,
    Zap,
    Award,
    ShoppingBag,
    GripVertical,
    ArrowLeft,
} from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';
import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';

interface HomepageOffer {
    id: number;
    icon: string;
    main_text: string;
    promo_text: string;
    link: string | null;
    sort_order: number;
    is_active: boolean;
}

interface Props {
    offers: HomepageOffer[];
    availableIcons: Record<string, string>;
    canCreateMore: boolean;
}

const iconMap: Record<string, LucideIcon> = {
    Gift,
    Truck,
    Wine,
    Percent,
    Tag,
    Sparkles,
    Star,
    Heart,
    Clock,
    Zap,
    Award,
    ShoppingBag,
};

export default function HomepageOffersIndex({ offers, availableIcons, canCreateMore }: Props) {
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [editingOffer, setEditingOffer] = useState<HomepageOffer | null>(null);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        icon: 'Gift',
        main_text: '',
        promo_text: '',
        link: '',
        is_active: true,
    });

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        post('/dashboard/homepage-offers', {
            onSuccess: () => {
                toast.success('Offer created successfully');
                setIsCreateDialogOpen(false);
                reset();
            },
            onError: () => {
                toast.error('Failed to create offer');
            },
        });
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingOffer) return;

        put(`/dashboard/homepage-offers/${editingOffer.id}`, {
            onSuccess: () => {
                toast.success('Offer updated successfully');
                setEditingOffer(null);
                reset();
            },
            onError: () => {
                toast.error('Failed to update offer');
            },
        });
    };

    const handleDelete = () => {
        if (!deleteId) return;

        router.delete(`/dashboard/homepage-offers/${deleteId}`, {
            onSuccess: () => {
                toast.success('Offer deleted successfully');
                setDeleteId(null);
            },
            onError: () => {
                toast.error('Failed to delete offer');
            },
        });
    };

    const toggleStatus = (offer: HomepageOffer) => {
        router.post(`/dashboard/homepage-offers/${offer.id}/toggle`, {}, {
            onSuccess: () => {
                toast.success(`Offer ${offer.is_active ? 'deactivated' : 'activated'}`);
            },
            onError: () => {
                toast.error('Failed to update status');
            },
        });
    };

    const openEditDialog = (offer: HomepageOffer) => {
        setData({
            icon: offer.icon,
            main_text: offer.main_text,
            promo_text: offer.promo_text,
            link: offer.link || '',
            is_active: offer.is_active,
        });
        setEditingOffer(offer);
    };

    const closeEditDialog = () => {
        setEditingOffer(null);
        reset();
    };

    const openCreateDialog = () => {
        reset();
        setIsCreateDialogOpen(true);
    };

    const renderIcon = (iconName: string, className: string = 'h-6 w-6') => {
        const IconComponent = iconMap[iconName] || Gift;
        return <IconComponent className={className} />;
    };

    return (
        <AppLayout>
            <Head title="Homepage Offers" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard">
                            <Button variant="outline" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold">Homepage Offers</h1>
                            <p className="text-muted-foreground">
                                Manage the promotional banner offers displayed on the homepage (max 4)
                            </p>
                        </div>
                    </div>
                    <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                        <DialogTrigger asChild>
                            <Button
                                onClick={openCreateDialog}
                                disabled={!canCreateMore}
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Add Offer
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Create New Offer</DialogTitle>
                                <DialogDescription>
                                    Add a new promotional offer to display on the homepage banner.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleCreate}>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="icon">Icon</Label>
                                        <Select
                                            value={data.icon}
                                            onValueChange={(value) => setData('icon', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select icon" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(availableIcons).map(([key, label]) => (
                                                    <SelectItem key={key} value={key}>
                                                        <div className="flex items-center gap-2">
                                                            {renderIcon(key, 'h-4 w-4')}
                                                            <span>{label}</span>
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.icon && <p className="text-sm text-red-500">{errors.icon}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="main_text">Main Text</Label>
                                        <Input
                                            id="main_text"
                                            value={data.main_text}
                                            onChange={(e) => setData('main_text', e.target.value)}
                                            placeholder="e.g., Buy 1 Get 2nd"
                                        />
                                        {errors.main_text && <p className="text-sm text-red-500">{errors.main_text}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="promo_text">Promo Text</Label>
                                        <Input
                                            id="promo_text"
                                            value={data.promo_text}
                                            onChange={(e) => setData('promo_text', e.target.value)}
                                            placeholder="e.g., 50% Off"
                                        />
                                        {errors.promo_text && <p className="text-sm text-red-500">{errors.promo_text}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="link">Link (optional)</Label>
                                        <Input
                                            id="link"
                                            value={data.link}
                                            onChange={(e) => setData('link', e.target.value)}
                                            placeholder="e.g., /shop?discount=true"
                                        />
                                        {errors.link && <p className="text-sm text-red-500">{errors.link}</p>}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Switch
                                            id="is_active"
                                            checked={data.is_active}
                                            onCheckedChange={(checked) => setData('is_active', checked)}
                                        />
                                        <Label htmlFor="is_active">Active</Label>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                                        Cancel
                                    </Button>
                                    <Button type="submit" disabled={processing}>
                                        Create Offer
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Info Card */}
                {!canCreateMore && (
                    <Card className="border-amber-200 bg-amber-50">
                        <CardContent className="pt-4">
                            <p className="text-amber-800">
                                Maximum of 4 offers reached. Delete an existing offer to add a new one.
                            </p>
                        </CardContent>
                    </Card>
                )}

                {/* Offers List */}
                <div className="grid gap-4 md:grid-cols-2">
                    {offers.map((offer) => {
                        return (
                            <Card key={offer.id} className={!offer.is_active ? 'opacity-60' : ''}>
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-[#A42062] to-[#6D182F] text-white">
                                                {renderIcon(offer.icon)}
                                            </div>
                                            <div>
                                                <CardTitle className="text-lg">{offer.main_text}</CardTitle>
                                                <CardDescription className="text-[#FFD862] font-semibold">
                                                    {offer.promo_text}
                                                </CardDescription>
                                            </div>
                                        </div>
                                        <Badge variant={offer.is_active ? 'default' : 'secondary'}>
                                            {offer.is_active ? 'Active' : 'Inactive'}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <GripVertical className="h-4 w-4" />
                                            <span>Order: {offer.sort_order}</span>
                                            {offer.link && (
                                                <span className="ml-2">• Link: {offer.link}</span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Switch
                                                checked={offer.is_active}
                                                onCheckedChange={() => toggleStatus(offer)}
                                            />
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                onClick={() => openEditDialog(offer)}
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                onClick={() => setDeleteId(offer.id)}
                                            >
                                                <Trash2 className="h-4 w-4 text-red-500" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {offers.length === 0 && (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12">
                            <Gift className="h-12 w-12 text-muted-foreground mb-4" />
                            <h3 className="text-lg font-semibold">No Offers Yet</h3>
                            <p className="text-muted-foreground mb-4">
                                Create your first homepage offer to display on the banner.
                            </p>
                            <Button onClick={openCreateDialog}>
                                <Plus className="mr-2 h-4 w-4" />
                                Add First Offer
                            </Button>
                        </CardContent>
                    </Card>
                )}

                {/* Preview Section */}
                {offers.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Preview</CardTitle>
                            <CardDescription>How the offers will appear on the homepage</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div
                                className="rounded-lg py-4 px-4"
                                style={{
                                    background: 'linear-gradient(180deg, #A42062 0%, #6D182F 100%)',
                                }}
                            >
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                    {offers.filter(o => o.is_active).map((offer) => (
                                        <div
                                            key={offer.id}
                                            className="flex items-center justify-between gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-3"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="text-white">
                                                    {renderIcon(offer.icon)}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-semibold text-white">
                                                        {offer.main_text}
                                                    </span>
                                                    <span className="text-xs font-bold text-[#FFD862]">
                                                        {offer.promo_text}
                                                    </span>
                                                </div>
                                            </div>
                                            <svg
                                                width="24"
                                                height="10"
                                                viewBox="0 0 28 12"
                                                fill="none"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path
                                                    d="M27.4904 5.31498L27.4895 5.31406L22.4328 0.281803C22.054 -0.0951806 21.4413 -0.0937777 21.0642 0.285093C20.6872 0.663916 20.6886 1.27664 21.0675 1.65367L24.4625 5.03226H0.967742C0.433258 5.03226 0 5.46552 0 6C0 6.53448 0.433258 6.96774 0.967742 6.96774H24.4624L21.0675 10.3463C20.6887 10.7234 20.6872 11.3361 21.0643 11.7149C21.4413 12.0938 22.0541 12.0951 22.4329 11.7182L27.4895 6.68594L27.4904 6.68502C27.8694 6.30673 27.8682 5.69202 27.4904 5.31498Z"
                                                    fill="white"
                                                />
                                            </svg>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Edit Dialog */}
            <Dialog open={!!editingOffer} onOpenChange={(open) => !open && closeEditDialog()}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Offer</DialogTitle>
                        <DialogDescription>
                            Update the promotional offer details.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleUpdate}>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="edit_icon">Icon</Label>
                                <Select
                                    value={data.icon}
                                    onValueChange={(value) => setData('icon', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select icon" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(availableIcons).map(([key, label]) => (
                                            <SelectItem key={key} value={key}>
                                                <div className="flex items-center gap-2">
                                                    {renderIcon(key, 'h-4 w-4')}
                                                    <span>{label}</span>
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="edit_main_text">Main Text</Label>
                                <Input
                                    id="edit_main_text"
                                    value={data.main_text}
                                    onChange={(e) => setData('main_text', e.target.value)}
                                    placeholder="e.g., Buy 1 Get 2nd"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="edit_promo_text">Promo Text</Label>
                                <Input
                                    id="edit_promo_text"
                                    value={data.promo_text}
                                    onChange={(e) => setData('promo_text', e.target.value)}
                                    placeholder="e.g., 50% Off"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="edit_link">Link (optional)</Label>
                                <Input
                                    id="edit_link"
                                    value={data.link}
                                    onChange={(e) => setData('link', e.target.value)}
                                    placeholder="e.g., /shop?discount=true"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <Switch
                                    id="edit_is_active"
                                    checked={data.is_active}
                                    onCheckedChange={(checked) => setData('is_active', checked)}
                                />
                                <Label htmlFor="edit_is_active">Active</Label>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={closeEditDialog}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={processing}>
                                Save Changes
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Offer</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete this offer? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-red-500 hover:bg-red-600">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
