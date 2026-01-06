import { Head, router, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2 } from 'lucide-react';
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
    const [isCreating, setIsCreating] = useState(false);
    const { data, setData, post, processing, reset } = useForm({
        question: '',
        answer: '',
        category: '',
        is_active: true,
        sort_order: 0,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/dashboard/cms/faqs', {
            onSuccess: () => {
                toast.success('FAQ created successfully');
                reset();
                setIsCreating(false);
            },
            onError: () => {
                toast.error('Failed to create FAQ');
            },
        });
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this FAQ?')) {
            router.delete(`/dashboard/cms/faqs/${id}`, {
                onSuccess: () => {
                    toast.success('FAQ deleted successfully');
                },
                onError: () => {
                    toast.error('Failed to delete FAQ');
                },
            });
        }
    };

    return (
        <AppLayout>
            <Head title="CMS FAQs" />
            
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">CMS FAQs</h1>
                        <p className="text-muted-foreground">
                            Manage frequently asked questions
                        </p>
                    </div>
                    <Button onClick={() => setIsCreating(!isCreating)}>
                        <Plus className="mr-2 h-4 w-4" />
                        {isCreating ? 'Cancel' : 'Create FAQ'}
                    </Button>
                </div>

                {isCreating && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Create New FAQ</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="question">Question</Label>
                                    <Input
                                        id="question"
                                        value={data.question}
                                        onChange={(e) => setData('question', e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="answer">Answer</Label>
                                    <Textarea
                                        id="answer"
                                        value={data.answer}
                                        onChange={(e) => setData('answer', e.target.value)}
                                        rows={4}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="category">Category (optional)</Label>
                                    <Input
                                        id="category"
                                        value={data.category}
                                        onChange={(e) => setData('category', e.target.value)}
                                    />
                                </div>
                                <div className="flex justify-end gap-2">
                                    <Button type="button" variant="outline" onClick={() => setIsCreating(false)}>
                                        Cancel
                                    </Button>
                                    <Button type="submit" disabled={processing}>
                                        Create FAQ
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                )}

                <div className="grid gap-4">
                    {faqs.length === 0 ? (
                        <Card>
                            <CardContent className="py-10 text-center">
                                <p className="text-muted-foreground">No FAQs found.</p>
                            </CardContent>
                        </Card>
                    ) : (
                        faqs.map(faq => (
                            <Card key={faq.id}>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <CardTitle className="text-lg">{faq.question}</CardTitle>
                                            {faq.category && (
                                                <Badge variant="outline" className="mt-2">
                                                    {faq.category}
                                                </Badge>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {faq.is_active ? (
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
                                                onClick={() => handleDelete(faq.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground whitespace-pre-line">
                                        {faq.answer}
                                    </p>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

