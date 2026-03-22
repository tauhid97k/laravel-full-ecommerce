import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import type { FormDataConvertible } from '@inertiajs/core';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Upload } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface Event {
    id: number;
    title: string;
    slug: string;
    description: string;
    short_description?: string;
    event_date: string;
    start_time: string;
    end_time: string;
    location: string;
    venue?: string;
    price_per_ticket: number;
    price_per_ticket_in_ksh: number;
    early_bird_type?: string | null;
    early_bird_price?: number | null;
    early_bird_price_in_ksh?: number | null;
    early_bird_ends_at?: string | null;
    early_bird_ticket_limit?: number | null;
    max_capacity?: number;
    available_tickets?: number;
    status: string;
    is_featured: boolean;
    featured_image_url?: string;
    image_urls?: string[];
    meta_title?: string;
    meta_description?: string;
}

interface Props {
    event: Event;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Events', href: '/management/events' },
    { title: 'Edit', href: '#' },
];

export default function EditEvent({ event }: Props) {
    const [featuredImagePreview, setFeaturedImagePreview] = useState<
        string | null
    >(event.featured_image_url || null);
    const [processing, setProcessing] = useState(false);

    const form = useForm({
        title: event.title,
        slug: event.slug,
        description: event.description,
        short_description: event.short_description || '',
        event_date: event.event_date,
        start_time: event.start_time,
        end_time: event.end_time,
        location: event.location,
        venue: event.venue || '',
        price_per_ticket: event.price_per_ticket_in_ksh.toString(),
        early_bird_type: event.early_bird_type || 'none',
        early_bird_price: event.early_bird_price_in_ksh
            ? event.early_bird_price_in_ksh.toString()
            : '',
        early_bird_ends_at: event.early_bird_ends_at || '',
        early_bird_ticket_limit: event.early_bird_ticket_limit
            ? event.early_bird_ticket_limit.toString()
            : '',
        max_capacity: event.max_capacity?.toString() || '',
        available_tickets: event.available_tickets?.toString() || '',
        status: event.status,
        is_featured: event.is_featured,
        meta_title: event.meta_title || '',
        meta_description: event.meta_description || '',
        featured_image: null as File | null,
    });

    const handleTitleChange = (value: string) => {
        form.setData('title', value);
        // Auto-generate slug if empty
        if (!form.data.slug) {
            const slug = value
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            form.setData('slug', slug);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFeaturedImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
            form.setData('featured_image', file);
        }
    };

    const removeImage = () => {
        setFeaturedImagePreview(null);
        form.setData('featured_image', null);
    };

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing(true);
        router.post(
            `/management/events/${event.id}`,
            {
                ...form.data,
                _method: 'PUT',
            } as Record<string, FormDataConvertible>,
            {
                forceFormData: true,
                onSuccess: () => {
                    toast.success('Event updated successfully');
                    router.visit('/management/events');
                },
                onError: (errors) => {
                    form.setError(errors as Record<string, string>);
                    console.error('Form errors:', errors);
                    toast.error(
                        'Failed to update event. Please check the form.',
                    );
                },
                onFinish: () => setProcessing(false),
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Event: ${event.title}`} />

            <div className="flex flex-col gap-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold">Edit Event</h1>
                    <Button variant="outline" asChild>
                        <Link href="/management/events">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Go Back
                        </Link>
                    </Button>
                </div>

                <form onSubmit={onSubmit}>
                    <FieldSet disabled={processing}>
                        <div className="flex flex-col gap-6">
                            {/* Basic Information */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Basic Information</CardTitle>
                                    <CardDescription>
                                        Enter the basic details for your event
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                        <FieldGroup>
                                            <FieldLabel htmlFor="title">
                                                Title *
                                            </FieldLabel>
                                            <Input
                                                id="title"
                                                value={form.data.title}
                                                onChange={(e) =>
                                                    handleTitleChange(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Wine & Cheese Pairing Evening"
                                                required
                                            />
                                            <FieldError>
                                                {form.errors.title}
                                            </FieldError>
                                        </FieldGroup>

                                        <FieldGroup>
                                            <FieldLabel htmlFor="slug">
                                                Slug
                                            </FieldLabel>
                                            <Input
                                                id="slug"
                                                value={form.data.slug}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'slug',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="wine-cheese-pairing-evening"
                                            />
                                            <FieldError>
                                                {form.errors.slug}
                                            </FieldError>
                                            <p className="text-xs text-muted-foreground">
                                                Leave empty to auto-generate
                                                from title
                                            </p>
                                        </FieldGroup>
                                    </div>

                                    <FieldGroup>
                                        <FieldLabel htmlFor="short_description">
                                            Short Description
                                        </FieldLabel>
                                        <Textarea
                                            id="short_description"
                                            value={form.data.short_description}
                                            onChange={(e) =>
                                                form.setData(
                                                    'short_description',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="A brief description shown in event listings"
                                            rows={2}
                                            maxLength={500}
                                        />
                                        <FieldError>
                                            {form.errors.short_description}
                                        </FieldError>
                                        <p className="text-right text-xs text-muted-foreground">
                                            {form.data.short_description.length}
                                            /500
                                        </p>
                                    </FieldGroup>

                                    <FieldGroup>
                                        <FieldLabel htmlFor="description">
                                            Full Description
                                        </FieldLabel>
                                        <RichTextEditor
                                            value={form.data.description}
                                            onChange={(value) =>
                                                form.setData(
                                                    'description',
                                                    value,
                                                )
                                            }
                                            placeholder="Describe your event in detail..."
                                            editorClassName="min-h-[200px]"
                                        />
                                        <FieldError>
                                            {form.errors.description}
                                        </FieldError>
                                    </FieldGroup>
                                </CardContent>
                            </Card>

                            {/* Event Details */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Event Details</CardTitle>
                                    <CardDescription>
                                        Set the date, time, and location for
                                        your event
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                                        <FieldGroup>
                                            <FieldLabel htmlFor="event_date">
                                                Event Date *
                                            </FieldLabel>
                                            <Input
                                                id="event_date"
                                                type="date"
                                                value={form.data.event_date}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'event_date',
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                            />
                                            <FieldError>
                                                {form.errors.event_date}
                                            </FieldError>
                                        </FieldGroup>

                                        <FieldGroup>
                                            <FieldLabel htmlFor="start_time">
                                                Start Time *
                                            </FieldLabel>
                                            <Input
                                                id="start_time"
                                                type="time"
                                                value={form.data.start_time}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'start_time',
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                            />
                                            <FieldError>
                                                {form.errors.start_time}
                                            </FieldError>
                                        </FieldGroup>

                                        <FieldGroup>
                                            <FieldLabel htmlFor="end_time">
                                                End Time *
                                            </FieldLabel>
                                            <Input
                                                id="end_time"
                                                type="time"
                                                value={form.data.end_time}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'end_time',
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                            />
                                            <FieldError>
                                                {form.errors.end_time}
                                            </FieldError>
                                        </FieldGroup>
                                    </div>

                                    <FieldGroup>
                                        <FieldLabel htmlFor="location">
                                            Location *
                                        </FieldLabel>
                                        <Input
                                            id="location"
                                            value={form.data.location}
                                            onChange={(e) =>
                                                form.setData(
                                                    'location',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Nairobi"
                                            required
                                        />
                                        <FieldError>
                                            {form.errors.location}
                                        </FieldError>
                                    </FieldGroup>

                                    <FieldGroup>
                                        <FieldLabel htmlFor="venue">
                                            Venue
                                        </FieldLabel>
                                        <Input
                                            id="venue"
                                            value={form.data.venue}
                                            onChange={(e) =>
                                                form.setData(
                                                    'venue',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Vino Luxe Lounge, Westlands"
                                        />
                                        <FieldError>
                                            {form.errors.venue}
                                        </FieldError>
                                    </FieldGroup>
                                </CardContent>
                            </Card>

                            {/* Pricing & Capacity */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Pricing & Capacity</CardTitle>
                                    <CardDescription>
                                        Set ticket pricing and event capacity
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {/* Regular Pricing */}
                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                                        <FieldGroup>
                                            <FieldLabel htmlFor="price_per_ticket">
                                                Regular Price (KShs) *
                                            </FieldLabel>
                                            <Input
                                                id="price_per_ticket"
                                                type="number"
                                                value={
                                                    form.data.price_per_ticket
                                                }
                                                onChange={(e) =>
                                                    form.setData(
                                                        'price_per_ticket',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="4500"
                                                min="0"
                                                step="100"
                                                required
                                            />
                                            <FieldError>
                                                {form.errors.price_per_ticket}
                                            </FieldError>
                                        </FieldGroup>

                                        <FieldGroup>
                                            <FieldLabel htmlFor="max_capacity">
                                                Max Capacity
                                            </FieldLabel>
                                            <Input
                                                id="max_capacity"
                                                type="number"
                                                value={form.data.max_capacity}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'max_capacity',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="30"
                                                min="1"
                                            />
                                            <FieldError>
                                                {form.errors.max_capacity}
                                            </FieldError>
                                        </FieldGroup>

                                        <FieldGroup>
                                            <FieldLabel htmlFor="available_tickets">
                                                Available Tickets
                                            </FieldLabel>
                                            <Input
                                                id="available_tickets"
                                                type="number"
                                                value={
                                                    form.data.available_tickets
                                                }
                                                onChange={(e) =>
                                                    form.setData(
                                                        'available_tickets',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="30"
                                                min="0"
                                            />
                                            <FieldError>
                                                {form.errors.available_tickets}
                                            </FieldError>
                                        </FieldGroup>
                                    </div>

                                    {/* Early Bird Pricing */}
                                    <div className="rounded-lg border bg-muted/30 p-4">
                                        <h4 className="mb-4 text-sm font-medium">
                                            Early Bird Pricing (Optional)
                                        </h4>
                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                                            <FieldGroup>
                                                <FieldLabel htmlFor="early_bird_type">
                                                    Type
                                                </FieldLabel>
                                                <Select
                                                    value={
                                                        form.data
                                                            .early_bird_type
                                                    }
                                                    onValueChange={(value) =>
                                                        form.setData(
                                                            'early_bird_type',
                                                            value,
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger id="early_bird_type">
                                                        <SelectValue placeholder="None" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="none">
                                                            None
                                                        </SelectItem>
                                                        <SelectItem value="date">
                                                            Date-based
                                                        </SelectItem>
                                                        <SelectItem value="quota">
                                                            Ticket quota
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FieldError>
                                                    {
                                                        form.errors[
                                                            'early_bird_type' as keyof typeof form.errors
                                                        ]
                                                    }
                                                </FieldError>
                                            </FieldGroup>

                                            <FieldGroup>
                                                <FieldLabel htmlFor="early_bird_price">
                                                    Early Bird Price (KShs)
                                                </FieldLabel>
                                                <Input
                                                    id="early_bird_price"
                                                    type="number"
                                                    value={
                                                        form.data
                                                            .early_bird_price
                                                    }
                                                    onChange={(e) =>
                                                        form.setData(
                                                            'early_bird_price',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="3500"
                                                    min="0"
                                                    step="100"
                                                    disabled={
                                                        form.data
                                                            .early_bird_type ===
                                                        'none'
                                                    }
                                                />
                                                <FieldError>
                                                    {
                                                        form.errors[
                                                            'early_bird_price' as keyof typeof form.errors
                                                        ]
                                                    }
                                                </FieldError>
                                            </FieldGroup>

                                            {form.data.early_bird_type ===
                                                'date' && (
                                                <FieldGroup>
                                                    <FieldLabel htmlFor="early_bird_ends_at">
                                                        Ends On
                                                    </FieldLabel>
                                                    <Input
                                                        id="early_bird_ends_at"
                                                        type="date"
                                                        value={
                                                            form.data
                                                                .early_bird_ends_at
                                                        }
                                                        onChange={(e) =>
                                                            form.setData(
                                                                'early_bird_ends_at',
                                                                e.target.value,
                                                            )
                                                        }
                                                    />
                                                    <FieldError>
                                                        {
                                                            form.errors[
                                                                'early_bird_ends_at' as keyof typeof form.errors
                                                            ]
                                                        }
                                                    </FieldError>
                                                </FieldGroup>
                                            )}

                                            {form.data.early_bird_type ===
                                                'quota' && (
                                                <FieldGroup>
                                                    <FieldLabel htmlFor="early_bird_ticket_limit">
                                                        Ticket Limit
                                                    </FieldLabel>
                                                    <Input
                                                        id="early_bird_ticket_limit"
                                                        type="number"
                                                        value={
                                                            form.data
                                                                .early_bird_ticket_limit
                                                        }
                                                        onChange={(e) =>
                                                            form.setData(
                                                                'early_bird_ticket_limit',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="10"
                                                        min="1"
                                                    />
                                                    <FieldError>
                                                        {
                                                            form.errors[
                                                                'early_bird_ticket_limit' as keyof typeof form.errors
                                                            ]
                                                        }
                                                    </FieldError>
                                                </FieldGroup>
                                            )}
                                        </div>
                                        <p className="mt-3 text-xs text-muted-foreground">
                                            {form.data.early_bird_type ===
                                                'date' &&
                                                'Early bird price applies until the specified date.'}
                                            {form.data.early_bird_type ===
                                                'quota' &&
                                                'Early bird price applies to the first N tickets sold.'}
                                            {form.data.early_bird_type ===
                                                'none' &&
                                                'Enable early bird pricing to offer discounted tickets.'}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Featured Image */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Featured Image</CardTitle>
                                    <CardDescription>
                                        Upload a featured image for your event
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <FieldGroup>
                                        {featuredImagePreview ? (
                                            <div className="relative">
                                                <img
                                                    src={featuredImagePreview}
                                                    alt="Featured image preview"
                                                    className="h-64 w-full rounded-lg object-cover"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={removeImage}
                                                    className="absolute top-2 right-2"
                                                >
                                                    Remove
                                                </Button>
                                            </div>
                                        ) : (
                                            <div className="rounded-lg border-2 border-dashed border-gray-300 p-8 text-center">
                                                <Upload className="mx-auto mb-4 h-12 w-12 text-gray-400" />
                                                <label
                                                    htmlFor="featured_image"
                                                    className="cursor-pointer"
                                                >
                                                    <span className="text-sm font-medium text-[#6D182F] hover:text-[#5a1426]">
                                                        Click to upload featured
                                                        image
                                                    </span>
                                                    <input
                                                        id="featured_image"
                                                        type="file"
                                                        accept="image/jpeg,image/png,image/webp"
                                                        onChange={
                                                            handleImageChange
                                                        }
                                                        className="hidden"
                                                    />
                                                </label>
                                                <p className="mt-2 text-xs text-gray-500">
                                                    PNG, JPG, WEBP up to 5MB
                                                </p>
                                            </div>
                                        )}
                                        <FieldError>
                                            {form.errors.featured_image}
                                        </FieldError>
                                    </FieldGroup>
                                </CardContent>
                            </Card>

                            {/* Settings */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Settings</CardTitle>
                                    <CardDescription>
                                        Configure publication settings
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <FieldGroup>
                                        <FieldLabel htmlFor="status">
                                            Status *
                                        </FieldLabel>
                                        <Select
                                            value={form.data.status}
                                            onValueChange={(value) =>
                                                form.setData('status', value)
                                            }
                                        >
                                            <SelectTrigger id="status">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="draft">
                                                    Draft
                                                </SelectItem>
                                                <SelectItem value="published">
                                                    Published
                                                </SelectItem>
                                                <SelectItem value="cancelled">
                                                    Cancelled
                                                </SelectItem>
                                                <SelectItem value="completed">
                                                    Completed
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FieldError>
                                            {form.errors.status}
                                        </FieldError>
                                    </FieldGroup>

                                    <FieldGroup>
                                        <div className="flex items-center space-x-2">
                                            <input
                                                type="checkbox"
                                                id="is_featured"
                                                checked={form.data.is_featured}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'is_featured',
                                                        e.target.checked,
                                                    )
                                                }
                                                className="h-4 w-4 rounded border-gray-300 text-[#6D182F] focus:ring-[#6D182F]"
                                            />
                                            <FieldLabel
                                                htmlFor="is_featured"
                                                className="cursor-pointer"
                                            >
                                                Mark as featured event
                                            </FieldLabel>
                                        </div>
                                    </FieldGroup>
                                </CardContent>
                            </Card>

                            {/* SEO Settings */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>SEO Settings</CardTitle>
                                    <CardDescription>
                                        Optimize your event for search engines
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <FieldGroup>
                                        <FieldLabel htmlFor="meta_title">
                                            Meta Title
                                        </FieldLabel>
                                        <Input
                                            id="meta_title"
                                            value={form.data.meta_title}
                                            onChange={(e) =>
                                                form.setData(
                                                    'meta_title',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="SEO title (leave empty to use event title)"
                                            maxLength={255}
                                        />
                                        <FieldError>
                                            {form.errors.meta_title}
                                        </FieldError>
                                    </FieldGroup>

                                    <FieldGroup>
                                        <FieldLabel htmlFor="meta_description">
                                            Meta Description
                                        </FieldLabel>
                                        <Textarea
                                            id="meta_description"
                                            value={form.data.meta_description}
                                            onChange={(e) =>
                                                form.setData(
                                                    'meta_description',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="SEO description"
                                            rows={3}
                                            maxLength={500}
                                        />
                                        <FieldError>
                                            {form.errors.meta_description}
                                        </FieldError>
                                        <p className="text-sm text-muted-foreground">
                                            {form.data.meta_description.length}
                                            /500 characters
                                        </p>
                                    </FieldGroup>
                                </CardContent>
                            </Card>

                            {/* Actions */}
                            <div className="flex items-center justify-end gap-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    asChild
                                    disabled={processing}
                                >
                                    <Link href="/management/events">
                                        Cancel
                                    </Link>
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-[#6D182F] hover:bg-[#5a1426]"
                                >
                                    {processing
                                        ? 'Updating...'
                                        : 'Update Event'}
                                </Button>
                            </div>
                        </div>
                    </FieldSet>
                </form>
            </div>
        </AppLayout>
    );
}
