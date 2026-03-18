import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Star } from 'lucide-react';
import { toast } from 'sonner';

interface Testimonial {
    id: number;
    name: string;
    text: string;
    location?: string;
    avatar?: string;
    rating: number;
    is_published: boolean;
    sort_order: number;
}

interface Props {
    testimonial: Testimonial;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Testimonials', href: '/management/testimonials' },
    { title: 'Edit', href: '#' },
];

export default function EditTestimonial({ testimonial }: Props) {
    const form = useForm<{
        name: string;
        text: string;
        location: string;
        avatar: string;
        rating: number;
        is_published: boolean;
        sort_order: number;
    }>({
        name: testimonial.name,
        text: testimonial.text,
        location: testimonial.location || '',
        avatar: testimonial.avatar || '',
        rating: testimonial.rating,
        is_published: testimonial.is_published,
        sort_order: testimonial.sort_order,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(`/management/testimonials/${testimonial.id}`, {
            onSuccess: () => {
                toast.success('Testimonial updated successfully');
            },
            onError: () => {
                toast.error('Failed to update testimonial');
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Testimonial" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" asChild>
                        <Link href="/management/testimonials">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold">Edit Testimonial</h1>
                        <p className="text-muted-foreground">
                            Update customer testimonial information
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid gap-6 lg:grid-cols-3">
                        {/* Main Form */}
                        <div className="lg:col-span-2 space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Testimonial Details</CardTitle>
                                    <CardDescription>
                                        Enter the customer's testimonial information
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <FieldSet>
                                        <FieldGroup>
                                            <Field>
                                                <FieldLabel>
                                                    Customer Name <span className="text-destructive">*</span>
                                                </FieldLabel>
                                                <Input
                                                    value={form.data.name}
                                                    onChange={(e) => form.setData('name', e.target.value)}
                                                    placeholder="John Doe"
                                                    required
                                                />
                                                <FieldError>{form.errors.name}</FieldError>
                                            </Field>
                                        </FieldGroup>

                                        <FieldGroup>
                                            <Field>
                                                <FieldLabel>
                                                    Testimonial Text <span className="text-destructive">*</span>
                                                </FieldLabel>
                                                <Textarea
                                                    value={form.data.text}
                                                    onChange={(e) => form.setData('text', e.target.value)}
                                                    placeholder="Enter the customer's testimonial..."
                                                    rows={6}
                                                    required
                                                    maxLength={1000}
                                                />
                                                <div className="text-sm text-muted-foreground mt-1">
                                                    {form.data.text.length}/1000 characters
                                                </div>
                                                <FieldError>{form.errors.text}</FieldError>
                                            </Field>
                                        </FieldGroup>

                                        <FieldGroup>
                                            <Field>
                                                <FieldLabel>Location</FieldLabel>
                                                <Input
                                                    value={form.data.location}
                                                    onChange={(e) => form.setData('location', e.target.value)}
                                                    placeholder="Nairobi, Kenya"
                                                />
                                                <FieldError>{form.errors.location}</FieldError>
                                            </Field>
                                        </FieldGroup>

                                        <FieldGroup>
                                            <Field>
                                                <FieldLabel>Avatar URL</FieldLabel>
                                                <Input
                                                    type="url"
                                                    value={form.data.avatar}
                                                    onChange={(e) => form.setData('avatar', e.target.value)}
                                                    placeholder="https://example.com/avatar.jpg"
                                                />
                                                <FieldError>{form.errors.avatar}</FieldError>
                                            </Field>
                                        </FieldGroup>
                                    </FieldSet>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Settings</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <Field>
                                        <FieldLabel>Rating</FieldLabel>
                                        <Select
                                            value={form.data.rating.toString()}
                                            onValueChange={(value) => form.setData('rating', parseInt(value))}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {[5, 4, 3, 2, 1].map((rating) => (
                                                    <SelectItem key={rating} value={rating.toString()}>
                                                        <div className="flex items-center gap-2">
                                                            {[...Array(5)].map((_, i) => (
                                                                <Star
                                                                    key={i}
                                                                    className={`h-4 w-4 ${
                                                                        i < rating
                                                                            ? 'fill-yellow-400 text-yellow-400'
                                                                            : 'text-gray-300'
                                                                    }`}
                                                                />
                                                            ))}
                                                            <span className="ml-2">{rating} stars</span>
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FieldError>{form.errors.rating}</FieldError>
                                    </Field>

                                    <Field>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <FieldLabel>Published</FieldLabel>
                                                <p className="text-sm text-muted-foreground">
                                                    Show this testimonial on the homepage
                                                </p>
                                            </div>
                                            <Switch
                                                checked={form.data.is_published}
                                                onCheckedChange={(checked) =>
                                                    form.setData('is_published', checked)
                                                }
                                            />
                                        </div>
                                        <FieldError>{form.errors.is_published}</FieldError>
                                    </Field>

                                    <Field>
                                        <FieldLabel>Sort Order</FieldLabel>
                                        <Input
                                            type="number"
                                            value={form.data.sort_order}
                                            onChange={(e) =>
                                                form.setData('sort_order', parseInt(e.target.value) || 0)
                                            }
                                            min="0"
                                        />
                                        <p className="text-sm text-muted-foreground mt-1">
                                            Lower numbers appear first
                                        </p>
                                        <FieldError>{form.errors.sort_order}</FieldError>
                                    </Field>
                                </CardContent>
                            </Card>

                            {/* Actions */}
                            <div className="flex gap-2">
                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                    className="flex-1"
                                >
                                    {form.processing ? 'Updating...' : 'Update Testimonial'}
                                </Button>
                                <Button type="button" variant="outline" asChild>
                                    <Link href="/management/testimonials">Cancel</Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}

