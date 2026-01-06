import { Head, router, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from '@inertiajs/react';

interface Section {
    id: number;
    key: string;
    name: string;
    page: string;
    title?: string;
    subtitle?: string;
    description?: string;
    content?: string;
    image?: string;
    background_image?: string;
    cta_buttons?: any[];
    is_active: boolean;
    sort_order: number;
    settings?: any;
}

interface Props {
    section: Section;
}

export default function CmsSectionsEdit({ section }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        key: section.key,
        name: section.name,
        page: section.page,
        title: section.title || '',
        subtitle: section.subtitle || '',
        description: section.description || '',
        content: section.content || '',
        image: section.image || '',
        background_image: section.background_image || '',
        cta_buttons: section.cta_buttons || [],
        is_active: section.is_active,
        sort_order: section.sort_order,
        settings: section.settings || {},
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/dashboard/cms/sections/${section.id}`, {
            onSuccess: () => {
                toast.success('Section updated successfully');
            },
            onError: () => {
                toast.error('Failed to update section');
            },
        });
    };

    return (
        <AppLayout>
            <Head title={`Edit Section: ${section.name}`} />
            
            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard/cms/sections">
                        <Button variant="outline" size="sm">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold">Edit Section</h1>
                        <p className="text-muted-foreground">
                            {section.name}
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Basic Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="key">Section Key *</Label>
                                <Input
                                    id="key"
                                    value={data.key}
                                    onChange={(e) => setData('key', e.target.value)}
                                    required
                                />
                                {errors.key && <p className="text-sm text-red-600">{errors.key}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="name">Section Name *</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    required
                                />
                                {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="page">Page *</Label>
                                <Select value={data.page} onValueChange={(value) => setData('page', value)}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="home">Home</SelectItem>
                                        <SelectItem value="about">About</SelectItem>
                                        <SelectItem value="contact">Contact</SelectItem>
                                        <SelectItem value="wine-lounge">Wine Lounge</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Content</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="title">Title</Label>
                                <Input
                                    id="title"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="subtitle">Subtitle</Label>
                                <Input
                                    id="subtitle"
                                    value={data.subtitle}
                                    onChange={(e) => setData('subtitle', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    rows={4}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="content">Content (HTML/JSON)</Label>
                                <Textarea
                                    id="content"
                                    value={data.content}
                                    onChange={(e) => setData('content', e.target.value)}
                                    rows={6}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Images</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="image">Image URL</Label>
                                <Input
                                    id="image"
                                    value={data.image}
                                    onChange={(e) => setData('image', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="background_image">Background Image URL</Label>
                                <Input
                                    id="background_image"
                                    value={data.background_image}
                                    onChange={(e) => setData('background_image', e.target.value)}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex justify-end gap-4">
                        <Link href="/dashboard/cms/sections">
                            <Button type="button" variant="outline">
                                Cancel
                            </Button>
                        </Link>
                        <Button type="submit" disabled={processing}>
                            <Save className="mr-2 h-4 w-4" />
                            Update Section
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}

