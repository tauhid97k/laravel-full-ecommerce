import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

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
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this menu? All menu items will also be deleted.')) {
            router.delete(`/dashboard/cms/menus/${id}`, {
                onSuccess: () => {
                    toast.success('Menu deleted successfully');
                },
                onError: () => {
                    toast.error('Failed to delete menu');
                },
            });
        }
    };

    return (
        <AppLayout>
            <Head title="CMS Menus" />
            
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">CMS Menus</h1>
                        <p className="text-muted-foreground">
                            Manage navigation menus and menu items
                        </p>
                    </div>
                    <Button onClick={() => router.visit('/dashboard/cms/menus/create')}>
                        <Plus className="mr-2 h-4 w-4" />
                        Create Menu
                    </Button>
                </div>

                <div className="grid gap-4">
                    {menus.length === 0 ? (
                        <Card>
                            <CardContent className="py-10 text-center">
                                <p className="text-muted-foreground">No menus found.</p>
                                <Button className="mt-4" variant="outline" onClick={() => router.visit('/dashboard/cms/menus/create')}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Create First Menu
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        menus.map(menu => (
                            <Card key={menu.id}>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle>{menu.name}</CardTitle>
                                            <CardDescription>
                                                Location: <code className="text-xs">{menu.location}</code>
                                                {menu.description && ` | ${menu.description}`}
                                            </CardDescription>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {menu.is_active ? (
                                                <Badge variant="default">Active</Badge>
                                            ) : (
                                                <Badge variant="secondary">Inactive</Badge>
                                            )}
                                            <Button variant="outline" size="sm">
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleDelete(menu.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    {menu.allItems && menu.allItems.length > 0 ? (
                                        <div className="space-y-2">
                                            {menu.allItems.map(item => (
                                                <div key={item.id} className="flex items-center justify-between p-2 border rounded">
                                                    <div className="flex items-center gap-2">
                                                        <span>{item.label}</span>
                                                        <Badge variant="outline" className="text-xs">
                                                            {item.route || item.url || '#'}
                                                        </Badge>
                                                    </div>
                                                    {item.children && item.children.length > 0 && (
                                                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-muted-foreground">No menu items</p>
                                    )}
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

