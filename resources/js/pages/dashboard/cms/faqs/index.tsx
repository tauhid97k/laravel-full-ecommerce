import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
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
    HelpCircle,
    ArrowLeft,
    MoreHorizontal,
    Eye,
    EyeOff,
    Tag,
    MessageCircleQuestion,
} from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';

interface Faq {
    id: number;
    question: string;
    answer: string;
    category?: string;
    is_active: boolean;
    sort_order: number;
}

interface Props {
    faqs: Faq[];
}

export default function CmsFaqsIndex({ faqs }: Props) {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingFaq, setEditingFaq] = useState<Faq | null>(null);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const { data, setData, post, put, processing, reset, errors } = useForm({
        question: '',
        answer: '',
        category: '',
        is_active: true,
        sort_order: 0,
    });

    const openCreateDialog = () => {
        reset();
        setEditingFaq(null);
        setIsDialogOpen(true);
    };

    const openEditDialog = (faq: Faq) => {
        setEditingFaq(faq);
        setData({
            question: faq.question,
            answer: faq.answer,
            category: faq.category || '',
            is_active: faq.is_active,
            sort_order: faq.sort_order,
        });
        setIsDialogOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingFaq) {
            put(`/management/cms/faqs/${editingFaq.id}`, {
                onSuccess: () => {
                    toast.success('FAQ updated successfully');
                    setIsDialogOpen(false);
                    reset();
                    setEditingFaq(null);
                },
                onError: () => {
                    toast.error('Failed to update FAQ');
                },
            });
        } else {
            post('/management/cms/faqs', {
                onSuccess: () => {
                    toast.success('FAQ created successfully');
                    setIsDialogOpen(false);
                    reset();
                },
                onError: () => {
                    toast.error('Failed to create FAQ');
                },
            });
        }
    };

    const handleDelete = () => {
        if (deleteId) {
            router.delete(`/management/cms/faqs/${deleteId}`, {
                onSuccess: () => {
                    toast.success('FAQ deleted successfully');
                    setDeleteId(null);
                },
                onError: () => {
                    toast.error('Failed to delete FAQ');
                },
            });
        }
    };

    const toggleStatus = (faq: Faq) => {
        router.patch(`/management/cms/faqs/${faq.id}/toggle`, {
            is_active: !faq.is_active,
        }, {
            onSuccess: () => {
                toast.success(`FAQ ${faq.is_active ? 'hidden' : 'published'} successfully`);
            },
            onError: () => {
                toast.error('Failed to update FAQ status');
            },
        });
    };

    // Group FAQs by category
    const groupedFaqs = faqs.reduce((acc, faq) => {
        const category = faq.category || 'General';
        if (!acc[category]) {
            acc[category] = [];
        }
        acc[category].push(faq);
        return acc;
    }, {} as Record<string, Faq[]>);

    const categories = Object.keys(groupedFaqs);

    return (
        <AppLayout>
            <Head title="CMS FAQs" />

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
                                <HelpCircle className="h-6 w-6 text-amber-500" />
                                FAQs Management
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Create and manage frequently asked questions
                            </p>
                        </div>
                    </div>
                    <Button onClick={openCreateDialog} className="w-full sm:w-auto">
                        <Plus className="mr-2 h-4 w-4" />
                        Add FAQ
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">{faqs.length}</p>
                                    <p className="text-sm text-muted-foreground">Total FAQs</p>
                                </div>
                                <MessageCircleQuestion className="h-8 w-8 text-amber-500/50" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">{faqs.filter(f => f.is_active).length}</p>
                                    <p className="text-sm text-muted-foreground">Published</p>
                                </div>
                                <Eye className="h-8 w-8 text-green-500/50" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">{faqs.filter(f => !f.is_active).length}</p>
                                    <p className="text-sm text-muted-foreground">Hidden</p>
                                </div>
                                <EyeOff className="h-8 w-8 text-gray-500/50" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">{categories.length}</p>
                                    <p className="text-sm text-muted-foreground">Categories</p>
                                </div>
                                <Tag className="h-8 w-8 text-blue-500/50" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* FAQs List */}
                {faqs.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <HelpCircle className="h-12 w-12 text-muted-foreground/50 mb-4" />
                            <h3 className="text-lg font-semibold mb-1">No FAQs found</h3>
                            <p className="text-sm text-muted-foreground mb-4">
                                Get started by creating your first FAQ.
                            </p>
                            <Button onClick={openCreateDialog}>
                                <Plus className="mr-2 h-4 w-4" />
                                Create FAQ
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-6">
                        {categories.map((category) => (
                            <Card key={category}>
                                <CardHeader className="pb-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Tag className="h-4 w-4 text-muted-foreground" />
                                            <CardTitle className="text-lg">{category}</CardTitle>
                                            <Badge variant="secondary" className="ml-2">
                                                {groupedFaqs[category].length}
                                            </Badge>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {groupedFaqs[category].map((faq, index) => (
                                        <div
                                            key={faq.id}
                                            className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                                        >
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <span className="text-sm font-medium text-muted-foreground">
                                                            {index + 1}.
                                                        </span>
                                                        <h4 className="font-medium text-foreground">
                                                            {faq.question}
                                                        </h4>
                                                        {!faq.is_active && (
                                                            <Badge variant="secondary" className="text-xs">
                                                                Hidden
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-muted-foreground pl-7 whitespace-pre-line line-clamp-3">
                                                        {faq.answer}
                                                    </p>
                                                </div>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 flex-shrink-0"
                                                        >
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => openEditDialog(faq)}>
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            Edit FAQ
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => toggleStatus(faq)}>
                                                            {faq.is_active ? (
                                                                <>
                                                                    <EyeOff className="mr-2 h-4 w-4" />
                                                                    Hide FAQ
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Eye className="mr-2 h-4 w-4" />
                                                                    Publish FAQ
                                                                </>
                                                            )}
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            className="text-destructive focus:text-destructive"
                                                            onClick={() => setDeleteId(faq.id)}
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {/* Create/Edit FAQ Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle>
                            {editingFaq ? 'Edit FAQ' : 'Create New FAQ'}
                        </DialogTitle>
                        <DialogDescription>
                            {editingFaq
                                ? 'Update the FAQ details below.'
                                : 'Add a new frequently asked question.'}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="question">Question *</Label>
                            <Input
                                id="question"
                                value={data.question}
                                onChange={(e) => setData('question', e.target.value)}
                                placeholder="e.g., What are your delivery options?"
                                required
                            />
                            {errors.question && (
                                <p className="text-sm text-destructive">{errors.question}</p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="answer">Answer *</Label>
                            <Textarea
                                id="answer"
                                value={data.answer}
                                onChange={(e) => setData('answer', e.target.value)}
                                placeholder="Provide a clear and helpful answer..."
                                rows={5}
                                required
                            />
                            {errors.answer && (
                                <p className="text-sm text-destructive">{errors.answer}</p>
                            )}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="category">Category</Label>
                                <Input
                                    id="category"
                                    value={data.category}
                                    onChange={(e) => setData('category', e.target.value)}
                                    placeholder="e.g., Shipping, Orders"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="sort_order">Sort Order</Label>
                                <Input
                                    id="sort_order"
                                    type="number"
                                    value={data.sort_order}
                                    onChange={(e) => setData('sort_order', parseInt(e.target.value) || 0)}
                                    placeholder="0"
                                />
                            </div>
                        </div>
                        <div className="flex items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                                <Label htmlFor="is_active">Published</Label>
                                <p className="text-sm text-muted-foreground">
                                    Make this FAQ visible on the website
                                </p>
                            </div>
                            <Switch
                                id="is_active"
                                checked={data.is_active}
                                onCheckedChange={(checked) => setData('is_active', checked)}
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsDialogOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {editingFaq ? 'Update FAQ' : 'Create FAQ'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete FAQ</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete this FAQ? This action cannot be undone.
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

