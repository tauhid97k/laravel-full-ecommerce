import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Pagination } from '@/components/ui/pagination';
import { Switch } from '@/components/ui/switch';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { PaginatedData } from '@/types/pagination';
import { Head, Link, router } from '@inertiajs/react';
import { ColumnDef } from '@tanstack/react-table';
import { formatDistanceToNow } from 'date-fns';
import { ArrowLeft, Check, Eye, MoreVertical, Settings, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDebounceCallback } from 'usehooks-ts';

interface PendingProduct {
    id: number;
    user_id: number;
    name: string;
    slug: string;
    price: number;
    status: string;
    moderation_status: 'auto' | 'pending' | 'approved' | 'rejected';
    moderated_at: string | null;
    created_at: string;
    featured_image_url: string | null;
    formatted_price: string;
    user: {
        id: number;
        name: string;
        email: string;
    };
    categories?: {
        id: number;
        name: string;
    }[];
}

interface Props {
    pendingProducts: PaginatedData<PendingProduct>;
    filters: {
        search: string;
    };
    counts: {
        products: number;
    };
    settings: {
        products_require_approval: boolean;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Moderation', href: '/management/moderation' },
];

export default function ModerationIndex({
    pendingProducts,
    filters,
    counts,
    settings,
}: Props) {
    const [isProcessing, setIsProcessing] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [productModeration, setProductModeration] = useState(
        settings.products_require_approval,
    );

    // Debounced search
    const debouncedSearch = useDebounceCallback((value: string) => {
        router.get(
            '/management/moderation',
            { search: value || undefined },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }, 300);

    const handleSettingChange = (key: string, value: boolean) => {
        router.post(
            '/management/moderation/settings',
            { key, value },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setProductModeration(value);
                    toast.success(
                        `Product moderation ${value ? 'turned on' : 'turned off'}`,
                    );
                },
                onError: () => {
                    toast.error('Failed to update setting');
                },
            },
        );
    };

    const handleApproveProduct = (product: PendingProduct) => {
        setIsProcessing(true);
        router.post(
            `/management/moderation/products/${product.slug}/approve`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Product approved and published');
                },
                onError: () => {
                    toast.error('Failed to approve product');
                },
                onFinish: () => {
                    setIsProcessing(false);
                },
            },
        );
    };

    const handleRejectProduct = (product: PendingProduct) => {
        setIsProcessing(true);
        router.post(
            `/management/moderation/products/${product.slug}/reject`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Product rejected');
                },
                onError: () => {
                    toast.error('Failed to reject product');
                },
                onFinish: () => {
                    setIsProcessing(false);
                },
            },
        );
    };

    const productColumns: ColumnDef<PendingProduct>[] = [
        {
            accessorKey: 'name',
            header: 'Product',
            cell: ({ row }) => (
                <div className="max-w-md">
                    <p className="line-clamp-1 font-medium">
                        {row.original.name}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'price',
            header: 'Price',
            cell: ({ row }) => (
                <span className="font-medium">
                    {row.original.formatted_price}
                </span>
            ),
        },
        {
            accessorKey: 'user',
            header: 'Submitted By',
            cell: ({ row }) => (
                <div>
                    <p className="font-medium">{row.original.user.name}</p>
                    <p className="text-sm text-muted-foreground">
                        {row.original.user.email}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'categories',
            header: 'Categories',
            cell: ({ row }) => (
                <div className="flex flex-wrap gap-1">
                    {row.original.categories?.slice(0, 2).map((cat) => (
                        <Badge key={cat.id} variant="secondary">
                            {cat.name}
                        </Badge>
                    ))}
                    {(row.original.categories?.length ?? 0) > 2 && (
                        <Badge variant="outline">
                            +{(row.original.categories?.length ?? 0) - 2}
                        </Badge>
                    )}
                </div>
            ),
        },
        {
            accessorKey: 'created_at',
            header: 'Submitted',
            cell: ({ row }) => (
                <span className="text-muted-foreground">
                    {formatDistanceToNow(new Date(row.original.created_at), {
                        addSuffix: true,
                    })}
                </span>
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
                        <DropdownMenuItem asChild>
                            <Link
                                href={`/management/products/${row.original.slug}`}
                            >
                                <Eye />
                                View Product
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => handleApproveProduct(row.original)}
                            disabled={isProcessing}
                        >
                            <Check />
                            Approve
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            variant="destructive"
                            onClick={() => handleRejectProduct(row.original)}
                            disabled={isProcessing}
                        >
                            <X />
                            Reject
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Moderation" />

            <div className="flex flex-col gap-6">
                {/* Header */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/dashboard">
                            <ArrowLeft />
                        </Link>
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-2xl font-semibold">Moderation</h1>
                        <p className="text-sm text-muted-foreground">
                            Review and approve pending products
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        onClick={() => setSettingsOpen(true)}
                        className="gap-2"
                    >
                        <Settings className="size-4" />
                        Moderation Settings
                    </Button>
                </div>

                {/* Card Wrapper */}
                <Card>
                    <CardContent className="p-4 md:p-6">
                        {/* Search */}
                        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center">
                            <Input
                                placeholder="Search products..."
                                defaultValue={filters.search || ''}
                                onChange={(e) =>
                                    debouncedSearch(e.target.value)
                                }
                                className="w-full sm:max-w-sm"
                            />
                            {counts.products > 0 && (
                                <Badge variant="secondary" className="gap-1">
                                    {counts.products} pending
                                </Badge>
                            )}
                        </div>

                        <DataTable
                            columns={productColumns}
                            data={pendingProducts.data}
                        />
                        <Pagination
                            links={pendingProducts.links}
                            from={pendingProducts.from}
                            to={pendingProducts.to}
                            total={pendingProducts.total}
                            perPage={pendingProducts.per_page}
                            currentPath="/management/moderation"
                        />
                    </CardContent>
                </Card>
            </div>

            {/* Settings Modal */}
            <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Moderation Settings</DialogTitle>
                        <DialogDescription>
                            Configure moderation requirements for products.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-6 py-4">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="product-moderation">
                                    Product Moderation
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                    Require approval before publishing products
                                </p>
                            </div>
                            <Switch
                                id="product-moderation"
                                checked={productModeration}
                                onCheckedChange={(checked) =>
                                    handleSettingChange(
                                        'products_require_approval',
                                        checked,
                                    )
                                }
                            />
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
