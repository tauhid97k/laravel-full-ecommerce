import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from '@inertiajs/react';
import { CmsImageUploader } from '@/components/cms-image-uploader';
import * as React from 'react';
import { IconPickerDialog } from '@/components/icon-picker-dialog';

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
    is_active: boolean;
    sort_order: number;
}

interface Props {
    section: Section;
}

interface SectionFormData {
    key: string;
    name: string;
    page: string;
    title: string;
    subtitle: string;
    description: string;
    content: string;
    image: string;
    background_image: string;
    is_active: boolean;
    sort_order: number;
}

type WineLoungeFeature = {
    icon: string;
    title: string;
    description: string;
};

type FeatureOffer = {
    icon: string;
    main_text: string;
    promo_text: string;
};

function parseFeaturesContent(raw: unknown): FeatureOffer[] {
    const fallback: FeatureOffer[] = [
        { icon: 'Gift', main_text: 'Buy 1 Get 2nd', promo_text: '50% Off' },
        { icon: 'Truck', main_text: 'Free Delivery', promo_text: 'Orders 5000+' },
        { icon: 'Wine', main_text: 'Unwind With Wine', promo_text: 'Fridays Ksh 550/Glass' },
        { icon: 'Percent', main_text: 'Get 5% OFF', promo_text: 'Your First Order' },
    ];

    if (typeof raw !== 'string' || raw.trim() === '') {
        return fallback;
    }

    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            return fallback;
        }

        const features = parsed
            .map((item) => {
                const obj = item as Record<string, unknown>;
                const icon = obj.icon;
                const main_text = obj.main_text;
                const promo_text = obj.promo_text;
                if (
                    typeof icon === 'string' &&
                    typeof main_text === 'string' &&
                    typeof promo_text === 'string'
                ) {
                    return { icon, main_text, promo_text };
                }
                return null;
            })
            .filter((x): x is FeatureOffer => x !== null);

        return features.length > 0 ? features : fallback;
    } catch {
        return fallback;
    }
}

function parseWineLoungeContent(raw: unknown): { heading: string; features: WineLoungeFeature[] } {
    const fallback: { heading: string; features: WineLoungeFeature[] } = {
        heading: 'Experience the Essence of Wine Culture',
        features: [
            {
                icon: 'Wine',
                title: 'Expert Sommeliers',
                description: 'Guided tastings from certified wine experts.',
            },
            {
                icon: 'Package',
                title: 'Premium Selection',
                description: 'Handpicked California wines and gourmet pairings.',
            },
            {
                icon: 'Heart',
                title: 'Intimate Ambience',
                description: 'Cozy, refined, and perfect for small gatherings.',
            },
            {
                icon: 'MapPin',
                title: 'Prime Location',
                description: 'Easily accessible in the heart of Nairobi.',
            },
        ],
    };

    if (typeof raw !== 'string' || raw.trim() === '') {
        return fallback;
    }

    try {
        const parsed = JSON.parse(raw) as { heading?: unknown; features?: unknown };
        const heading = typeof parsed.heading === 'string' ? parsed.heading : fallback.heading;
        const featuresRaw = Array.isArray(parsed.features) ? parsed.features : [];

        const features = featuresRaw
            .map((item) => {
                const obj = item as Record<string, unknown>;
                const icon = obj.icon;
                const title = obj.title;
                const description = obj.description;
                if (
                    typeof icon === 'string' &&
                    typeof title === 'string' &&
                    typeof description === 'string'
                ) {
                    return { icon, title, description };
                }
                return null;
            })
            .filter((x): x is WineLoungeFeature => x !== null);

        return {
            heading,
            features: features.length > 0 ? features : fallback.features,
        };
    } catch {
        return fallback;
    }
}

export default function CmsSectionsEdit({ section }: Props) {
    const { data, setData, put, processing, errors } = useForm<SectionFormData>({
        key: section.key,
        name: section.name,
        page: section.page,
        title: section.title || '',
        subtitle: section.subtitle || '',
        description: section.description || '',
        content: section.content || '',
        image: section.image || '',
        background_image: section.background_image || '',
        is_active: section.is_active,
        sort_order: section.sort_order,
    });

     const isWineLounge = data.key === 'wine_lounge';
     const isFeatures = data.key === 'features';
     const parsedWineLounge = React.useMemo(() => parseWineLoungeContent(section.content || ''), [section.content]);
     const parsedFeatures = React.useMemo(() => parseFeaturesContent(section.content || ''), [section.content]);
     const [wineLoungeHeading, setWineLoungeHeading] = React.useState(parsedWineLounge.heading);
     const [wineLoungeFeatures, setWineLoungeFeatures] = React.useState<WineLoungeFeature[]>(parsedWineLounge.features);
     const [featuresOffers, setFeaturesOffers] = React.useState<FeatureOffer[]>(parsedFeatures);

     React.useEffect(() => {
         if (!isWineLounge) {
             return;
         }
         setData(
             'content',
             JSON.stringify({
                 heading: wineLoungeHeading,
                 features: wineLoungeFeatures,
             })
         );
     }, [isWineLounge, setData, wineLoungeHeading, wineLoungeFeatures]);

     React.useEffect(() => {
         if (!isFeatures) {
             return;
         }
         setData('content', JSON.stringify(featuresOffers));
     }, [isFeatures, setData, featuresOffers]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/management/cms/sections/${section.id}`, {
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
                    <Link href="/management/cms/sections">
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

                            {isFeatures ? (
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <Label>Features & Offers</Label>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    setFeaturesOffers((prev) => [
                                                        ...prev,
                                                        { icon: 'Gift', main_text: '', promo_text: '' },
                                                    ])
                                                }
                                            >
                                                <Plus className="mr-2 h-4 w-4" />
                                                Add Feature
                                            </Button>
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            Add promotional features and offers that appear on the homepage
                                        </p>

                                        <div className="space-y-3">
                                            {featuresOffers.map((feature, index) => (
                                                <div key={index} className="rounded-lg border border-border p-4">
                                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                                                        <div className="space-y-2 md:col-span-3">
                                                            <Label>Icon</Label>
                                                            <IconPickerDialog
                                                                value={feature.icon}
                                                                onChange={(iconName) =>
                                                                    setFeaturesOffers((prev) =>
                                                                        prev.map((f, i) =>
                                                                            i === index ? { ...f, icon: iconName } : f
                                                                        )
                                                                    )
                                                                }
                                                            />
                                                        </div>

                                                        <div className="space-y-2 md:col-span-4">
                                                            <Label>Main Text</Label>
                                                            <Input
                                                                value={feature.main_text}
                                                                onChange={(e) =>
                                                                    setFeaturesOffers((prev) =>
                                                                        prev.map((f, i) =>
                                                                            i === index ? { ...f, main_text: e.target.value } : f
                                                                        )
                                                                    )
                                                                }
                                                                placeholder="e.g., Buy 1 Get 2nd"
                                                            />
                                                        </div>

                                                        <div className="space-y-2 md:col-span-4">
                                                            <Label>Promo Text</Label>
                                                            <Input
                                                                value={feature.promo_text}
                                                                onChange={(e) =>
                                                                    setFeaturesOffers((prev) =>
                                                                        prev.map((f, i) =>
                                                                            i === index
                                                                                ? { ...f, promo_text: e.target.value }
                                                                                : f
                                                                        )
                                                                    )
                                                                }
                                                                placeholder="e.g., 50% Off"
                                                            />
                                                        </div>

                                                        <div className="flex items-end justify-end md:col-span-1">
                                                            <Button
                                                                type="button"
                                                                variant="destructive"
                                                                size="icon"
                                                                onClick={() =>
                                                                    setFeaturesOffers((prev) =>
                                                                        prev.filter((_, i) => i !== index)
                                                                    )
                                                                }
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <Textarea className="hidden" value={data.content} readOnly rows={2} />
                                    </div>
                                </div>
                            ) : isWineLounge ? (
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="wine_lounge_heading">Heading</Label>
                                        <Input
                                            id="wine_lounge_heading"
                                            value={wineLoungeHeading}
                                            onChange={(e) => setWineLoungeHeading(e.target.value)}
                                            placeholder="Section heading"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <Label>Features</Label>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    setWineLoungeFeatures((prev) => [
                                                        ...prev,
                                                        { icon: 'Wine', title: '', description: '' },
                                                    ])
                                                }
                                            >
                                                <Plus className="mr-2 h-4 w-4" />
                                                Add
                                            </Button>
                                        </div>

                                        <div className="space-y-3">
                                            {wineLoungeFeatures.map((feature, index) => (
                                                <div key={index} className="rounded-lg border border-border p-4">
                                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                                                        <div className="space-y-2 md:col-span-3">
                                                            <Label>Icon</Label>
                                                            <IconPickerDialog
                                                                value={feature.icon}
                                                                onChange={(iconName) =>
                                                                    setWineLoungeFeatures((prev) =>
                                                                        prev.map((f, i) =>
                                                                            i === index ? { ...f, icon: iconName } : f
                                                                        )
                                                                    )
                                                                }
                                                            />
                                                        </div>

                                                        <div className="space-y-2 md:col-span-4">
                                                            <Label>Title</Label>
                                                            <Input
                                                                value={feature.title}
                                                                onChange={(e) =>
                                                                    setWineLoungeFeatures((prev) =>
                                                                        prev.map((f, i) =>
                                                                            i === index ? { ...f, title: e.target.value } : f
                                                                        )
                                                                    )
                                                                }
                                                                placeholder="Feature title"
                                                            />
                                                        </div>

                                                        <div className="space-y-2 md:col-span-4">
                                                            <Label>Description</Label>
                                                            <Input
                                                                value={feature.description}
                                                                onChange={(e) =>
                                                                    setWineLoungeFeatures((prev) =>
                                                                        prev.map((f, i) =>
                                                                            i === index
                                                                                ? { ...f, description: e.target.value }
                                                                                : f
                                                                        )
                                                                    )
                                                                }
                                                                placeholder="Feature description"
                                                            />
                                                        </div>

                                                        <div className="flex items-end justify-end md:col-span-1">
                                                            <Button
                                                                type="button"
                                                                variant="destructive"
                                                                size="icon"
                                                                onClick={() =>
                                                                    setWineLoungeFeatures((prev) =>
                                                                        prev.filter((_, i) => i !== index)
                                                                    )
                                                                }
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <Textarea className="hidden" value={data.content} readOnly rows={2} />
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <Label htmlFor="content">Content (HTML/JSON)</Label>
                                    <Textarea
                                        id="content"
                                        value={data.content}
                                        onChange={(e) => setData('content', e.target.value)}
                                        rows={6}
                                    />
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Images</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <CmsImageUploader
                                value={data.image || null}
                                onChange={(url) => setData('image', url || '')}
                                context="section_image"
                                label="Section Image"
                                description="Upload the main image for this section"
                            />
                        </CardContent>
                    </Card>

                    <div className="flex justify-end gap-4">
                        <Link href="/management/cms/sections">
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

