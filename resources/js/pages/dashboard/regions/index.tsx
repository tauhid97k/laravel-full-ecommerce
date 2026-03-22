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
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Edit, MoreHorizontal, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface Region {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    is_active: boolean;
    sort_order: number;
    products_count: number;
    created_at: string;
    updated_at: string;
}

interface Props {
    regions: Region[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Regions', href: '/management/regions' },
];

export default function RegionsIndex({ regions }: Props) {
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [regionToDelete, setRegionToDelete] = useState<Region | null>(null);

    const handleDelete = (region: Region) => {
        setRegionToDelete(region);
        setDeleteDialogOpen(true);
    };

    const confirmDelete = () => {
        if (regionToDelete) {
            router.delete(`/management/regions/${regionToDelete.id}`, {
                onSuccess: () => {
                    setDeleteDialogOpen(false);
                    setRegionToDelete(null);
                },
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Regions" />

            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/dashboard">
                            <ArrowLeft />
                        </Link>
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold tracking-tight">
                            Regions
                        </h1>
                        <p className="text-muted-foreground">
                            Manage product regions for your wine shop
                        </p>
                    </div>
                    <Link href="/management/regions/create">
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Region
                        </Button>
                    </Link>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>All Regions</CardTitle>
                        <CardDescription>
                            A list of all regions in your wine shop
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Slug</TableHead>
                                    <TableHead>Products</TableHead>
                                    <TableHead>Sort Order</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {regions.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={6}
                                            className="text-center text-muted-foreground"
                                        >
                                            No regions found. Create your first
                                            region to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    regions.map((region) => (
                                        <TableRow key={region.id}>
                                            <TableCell className="font-medium">
                                                {region.name}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {region.slug}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="secondary">
                                                    {region.products_count}{' '}
                                                    products
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {region.sort_order}
                                            </TableCell>
                                            <TableCell>
                                                {region.is_active ? (
                                                    <Badge variant="default">
                                                        Active
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="secondary">
                                                        Inactive
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                        >
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem
                                                            asChild
                                                        >
                                                            <Link
                                                                href={`/management/regions/${region.id}/edit`}
                                                                className="flex items-center"
                                                            >
                                                                <Edit className="mr-2 h-4 w-4" />
                                                                Edit
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={() =>
                                                                handleDelete(
                                                                    region,
                                                                )
                                                            }
                                                            className="text-destructive"
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

            <AlertDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            {regionToDelete &&
                            regionToDelete.products_count > 0 ? (
                                <>
                                    This region has{' '}
                                    {regionToDelete.products_count} product(s)
                                    associated with it. You cannot delete a
                                    region with products.
                                </>
                            ) : (
                                <>
                                    This action cannot be undone. This will
                                    permanently delete the region "
                                    {regionToDelete?.name}".
                                </>
                            )}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        {regionToDelete &&
                            regionToDelete.products_count === 0 && (
                                <AlertDialogAction onClick={confirmDelete}>
                                    Delete
                                </AlertDialogAction>
                            )}
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
