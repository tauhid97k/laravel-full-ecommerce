import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Edit, Trash2, MoreHorizontal, Layers, ArrowLeft, Eye, EyeOff, GripVertical } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';

interface Section {
    id: number;
    key: string;
    name: string;
    page: string;
    title?: string;
    is_active: boolean;
    sort_order: number;
}

interface Props {
    sections: Section[];
    currentPage: string;
    pages: string[];
}

export default function CmsSectionsIndex({ sections, currentPage, pages }: Props) {
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const handleDelete = () => {
        if (deleteId) {
            router.delete(`/management/cms/sections/${deleteId}`, {
                onSuccess: () => {
                    toast.success('Section deleted successfully');
                    setDeleteId(null);
                },
                onError: () => {
                    toast.error('Failed to delete section');
                },
            });
        }
    };

    const toggleStatus = (id: number, currentStatus: boolean) => {
        router.patch(`/management/cms/sections/${id}/toggle`, {
            is_active: !currentStatus,
        }, {
            onSuccess: () => {
                toast.success(`Section ${currentStatus ? 'deactivated' : 'activated'} successfully`);
            },
            onError: () => {
                toast.error('Failed to update section status');
            },
        });
    };

    return (
        <AppLayout>
            <Head title="CMS Sections" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/management/cms">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                                <Layers className="h-6 w-6 text-purple-500" />
                                Page Sections
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Manage content blocks and sections for each page
                            </p>
                        </div>
                    </div>
                    <Link href="/management/cms/sections/create">
                        <Button className="w-full sm:w-auto">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Section
                        </Button>
                    </Link>
                </div>

                {/* Page Filter Tabs */}
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base">Filter by Page</CardTitle>
                        <CardDescription>
                            Select a page to view and manage its sections
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Tabs value={currentPage} className="w-full">
                            <TabsList className="w-full flex-wrap h-auto gap-2 bg-transparent p-0">
                                {pages.map((page) => (
                                    <TabsTrigger
                                        key={page}
                                        value={page}
                                        onClick={() => router.get('/management/cms/sections', { page })}
                                        className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-4 py-2 rounded-full border"
                                    >
                                        {page.charAt(0).toUpperCase() + page.slice(1).replace(/-/g, ' ')}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </Tabs>
                    </CardContent>
                </Card>

                {/* Sections Table */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="capitalize">
                                    {currentPage.replace(/-/g, ' ')} Sections
                                </CardTitle>
                                <CardDescription>
                                    {sections.length} section{sections.length !== 1 ? 's' : ''} found
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {sections.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <Layers className="h-12 w-12 text-muted-foreground/50 mb-4" />
                                <h3 className="text-lg font-semibold mb-1">No sections found</h3>
                                <p className="text-sm text-muted-foreground mb-4">
                                    Get started by creating your first section for this page.
                                </p>
                                <Link href="/management/cms/sections/create">
                                    <Button>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Create Section
                                    </Button>
                                </Link>
                            </div>
                        ) : (
                            <div className="rounded-md border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-12">#</TableHead>
                                            <TableHead>Section Name</TableHead>
                                            <TableHead>Key</TableHead>
                                            <TableHead>Title</TableHead>
                                            <TableHead className="text-center">Status</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {sections.map((section, index) => (
                                            <TableRow key={section.id}>
                                                <TableCell className="font-medium text-muted-foreground">
                                                    <div className="flex items-center gap-2">
                                                        <GripVertical className="h-4 w-4 text-muted-foreground/50" />
                                                        {index + 1}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-medium">{section.name}</div>
                                                </TableCell>
                                                <TableCell>
                                                    <code className="px-2 py-1 rounded bg-muted text-xs font-mono">
                                                        {section.key}
                                                    </code>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="text-sm text-muted-foreground">
                                                        {section.title || '—'}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    {section.is_active ? (
                                                        <Badge className="bg-green-100 text-green-800 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400">
                                                            <Eye className="mr-1 h-3 w-3" />
                                                            Active
                                                        </Badge>
                                                    ) : (
                                                        <Badge variant="secondary" className="bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                                                            <EyeOff className="mr-1 h-3 w-3" />
                                                            Hidden
                                                        </Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem asChild>
                                                                <Link href={`/management/cms/sections/${section.id}/edit`}>
                                                                    <Edit className="mr-2 h-4 w-4" />
                                                                    Edit Section
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() => toggleStatus(section.id, section.is_active)}
                                                            >
                                                                {section.is_active ? (
                                                                    <>
                                                                        <EyeOff className="mr-2 h-4 w-4" />
                                                                        Hide Section
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Eye className="mr-2 h-4 w-4" />
                                                                        Show Section
                                                                    </>
                                                                )}
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                className="text-destructive focus:text-destructive"
                                                                onClick={() => setDeleteId(section.id)}
                                                            >
                                                                <Trash2 className="mr-2 h-4 w-4" />
                                                                Delete
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Section</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete this section? This action cannot be undone.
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

