import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Plus,
    Edit,
    Trash2,
    Menu as MenuIcon,
    ArrowLeft,
    MoreHorizontal,
    Eye,
    EyeOff,
    Link as LinkIcon,
    ExternalLink,
    LayoutList,
} from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';

interface MenuItem {
    id: number;
    label: string;
    url?: string;
    route?: string;
    icon?: string;
    is_active: boolean;
    sort_order: number;
    children?: MenuItem[];
}

interface Menu {
    id: number;
    name: string;
    location: string;
    description?: string;
    is_active: boolean;
    allItems?: MenuItem[];
}

interface Props {
    menus: Menu[];
}

export default function CmsMenusIndex({ menus }: Props) {
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const handleDelete = () => {
        if (deleteId) {
            router.delete(`/dashboard/cms/menus/${deleteId}`, {
                onSuccess: () => {
                    toast.success('Menu deleted successfully');
                    setDeleteId(null);
                },
                onError: () => {
                    toast.error('Failed to delete menu');
                },
            });
        }
    };

    const toggleStatus = (menu: Menu) => {
        router.patch(`/dashboard/cms/menus/${menu.id}/toggle`, {
            is_active: !menu.is_active,
        }, {
            onSuccess: () => {
                toast.success(`Menu ${menu.is_active ? 'deactivated' : 'activated'} successfully`);
            },
            onError: () => {
                toast.error('Failed to update menu status');
            },
        });
    };

    const totalItems = menus.reduce((acc, menu) => acc + (menu.allItems?.length || 0), 0);
    const activeMenus = menus.filter(m => m.is_active).length;

    return (
        <AppLayout>
            <Head title="CMS Menus" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard/cms">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                                <MenuIcon className="h-6 w-6 text-green-500" />
                                Navigation Menus
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Create and manage website navigation menus
                            </p>
                        </div>
                    </div>
                    <Button onClick={() => router.visit('/dashboard/cms/menus/create')} className="w-full sm:w-auto">
                        <Plus className="mr-2 h-4 w-4" />
                        Create Menu
                    </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">{menus.length}</p>
                                    <p className="text-sm text-muted-foreground">Total Menus</p>
                                </div>
                                <MenuIcon className="h-8 w-8 text-green-500/50" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">{activeMenus}</p>
                                    <p className="text-sm text-muted-foreground">Active</p>
                                </div>
                                <Eye className="h-8 w-8 text-blue-500/50" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">{totalItems}</p>
                                    <p className="text-sm text-muted-foreground">Total Items</p>
                                </div>
                                <LayoutList className="h-8 w-8 text-purple-500/50" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">{menus.length - activeMenus}</p>
                                    <p className="text-sm text-muted-foreground">Inactive</p>
                                </div>
                                <EyeOff className="h-8 w-8 text-gray-500/50" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Menus Grid */}
                {menus.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <MenuIcon className="h-12 w-12 text-muted-foreground/50 mb-4" />
                            <h3 className="text-lg font-semibold mb-1">No menus found</h3>
                            <p className="text-sm text-muted-foreground mb-4">
                                Create your first navigation menu to get started.
                            </p>
                            <Button onClick={() => router.visit('/dashboard/cms/menus/create')}>
                                <Plus className="mr-2 h-4 w-4" />
                                Create Menu
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2">
                        {menus.map((menu) => (
                            <Card key={menu.id} className="overflow-hidden">
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between">
                                        <div className="space-y-1">
                                            <CardTitle className="flex items-center gap-2">
                                                {menu.name}
                                                {menu.is_active ? (
                                                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400">
                                                        Active
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="secondary">Inactive</Badge>
                                                )}
                                            </CardTitle>
                                            <CardDescription className="flex items-center gap-2">
                                                <code className="px-2 py-0.5 rounded bg-muted text-xs font-mono">
                                                    {menu.location}
                                                </code>
                                                {menu.description && (
                                                    <span className="text-xs">{menu.description}</span>
                                                )}
                                            </CardDescription>
                                        </div>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => router.visit(`/dashboard/cms/menus/${menu.id}/edit`)}>
                                                    <Edit className="mr-2 h-4 w-4" />
                                                    Edit Menu
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => toggleStatus(menu)}>
                                                    {menu.is_active ? (
                                                        <>
                                                            <EyeOff className="mr-2 h-4 w-4" />
                                                            Deactivate
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Eye className="mr-2 h-4 w-4" />
                                                            Activate
                                                        </>
                                                    )}
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    className="text-destructive focus:text-destructive"
                                                    onClick={() => setDeleteId(menu.id)}
                                                >
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    {menu.allItems && menu.allItems.length > 0 ? (
                                        <div className="space-y-2">
                                            {menu.allItems.slice(0, 5).map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="flex items-center justify-between p-2 rounded-lg bg-muted/50"
                                                >
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <LinkIcon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                                        <span className="font-medium text-sm truncate">
                                                            {item.label}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2 flex-shrink-0">
                                                        {(item.route || item.url) && (
                                                            <code className="text-xs text-muted-foreground px-2 py-0.5 bg-background rounded max-w-[120px] truncate">
                                                                {item.route || item.url}
                                                            </code>
                                                        )}
                                                        {item.children && item.children.length > 0 && (
                                                            <Badge variant="outline" className="text-xs">
                                                                +{item.children.length}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                            {menu.allItems.length > 5 && (
                                                <p className="text-xs text-muted-foreground text-center pt-2">
                                                    +{menu.allItems.length - 5} more items
                                                </p>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="text-center py-6 text-muted-foreground">
                                            <LayoutList className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                            <p className="text-sm">No menu items yet</p>
                                            <Button
                                                variant="link"
                                                size="sm"
                                                onClick={() => router.visit(`/dashboard/cms/menus/${menu.id}/edit`)}
                                                className="mt-2"
                                            >
                                                Add items <ExternalLink className="ml-1 h-3 w-3" />
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Menu</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete this menu? All menu items will also be deleted. This action cannot be undone.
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

