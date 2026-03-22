import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';

interface Seo {
    id: number;
    page_identifier: string;
    meta_title?: string;
    meta_description?: string;
    meta_keywords?: string;
    canonical_url?: string;
    og_title?: string;
    og_description?: string;
    og_image?: string;
    og_type: string;
    twitter_card: string;
    twitter_title?: string;
    twitter_description?: string;
    twitter_image?: string;
    robots?: string;
}

interface Props {
    seo: Seo | null;
    pageIdentifier: string;
}

export default function CmsSeoEdit({ seo, pageIdentifier }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        meta_title: seo?.meta_title || '',
        meta_description: seo?.meta_description || '',
        meta_keywords: seo?.meta_keywords || '',
        canonical_url: seo?.canonical_url || '',
        og_title: seo?.og_title || '',
        og_description: seo?.og_description || '',
        og_image: seo?.og_image || '',
        og_type: seo?.og_type || 'website',
        twitter_card: seo?.twitter_card || 'summary_large_image',
        twitter_title: seo?.twitter_title || '',
        twitter_description: seo?.twitter_description || '',
        twitter_image: seo?.twitter_image || '',
        robots: seo?.robots || 'index, follow',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/management/cms/seo/${pageIdentifier}`, {
            onSuccess: () => {
                toast.success('SEO settings updated successfully');
            },
            onError: () => {
                toast.error('Failed to update SEO settings');
            },
        });
    };

    return (
        <AppLayout>
            <Head title={`Edit SEO: ${pageIdentifier}`} />

            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <Link href="/management/cms/seo">
                        <Button variant="outline" size="sm">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold">Edit SEO</h1>
                        <p className="text-muted-foreground">
                            Page: <code>{pageIdentifier}</code>
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <Tabs defaultValue="meta" className="space-y-4">
                        <TabsList>
                            <TabsTrigger value="meta">Meta Tags</TabsTrigger>
                            <TabsTrigger value="og">Open Graph</TabsTrigger>
                            <TabsTrigger value="twitter">
                                Twitter Cards
                            </TabsTrigger>
                            <TabsTrigger value="advanced">Advanced</TabsTrigger>
                        </TabsList>

                        <TabsContent value="meta" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Meta Tags</CardTitle>
                                    <CardDescription>
                                        Basic SEO meta tags for search engines
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="meta_title">
                                            Meta Title
                                        </Label>
                                        <Input
                                            id="meta_title"
                                            value={data.meta_title}
                                            onChange={(e) =>
                                                setData(
                                                    'meta_title',
                                                    e.target.value,
                                                )
                                            }
                                            maxLength={255}
                                            placeholder="Page title for search engines"
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            {data.meta_title.length}/255
                                            characters
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="meta_description">
                                            Meta Description
                                        </Label>
                                        <Textarea
                                            id="meta_description"
                                            value={data.meta_description}
                                            onChange={(e) =>
                                                setData(
                                                    'meta_description',
                                                    e.target.value,
                                                )
                                            }
                                            rows={3}
                                            maxLength={500}
                                            placeholder="Brief description for search results"
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            {data.meta_description.length}/500
                                            characters
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="meta_keywords">
                                            Meta Keywords
                                        </Label>
                                        <Input
                                            id="meta_keywords"
                                            value={data.meta_keywords}
                                            onChange={(e) =>
                                                setData(
                                                    'meta_keywords',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="keyword1, keyword2, keyword3"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="canonical_url">
                                            Canonical URL
                                        </Label>
                                        <Input
                                            id="canonical_url"
                                            type="url"
                                            value={data.canonical_url}
                                            onChange={(e) =>
                                                setData(
                                                    'canonical_url',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="https://example.com/page"
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="og" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Open Graph Tags</CardTitle>
                                    <CardDescription>
                                        Social media sharing preview
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="og_title">
                                            OG Title
                                        </Label>
                                        <Input
                                            id="og_title"
                                            value={data.og_title}
                                            onChange={(e) =>
                                                setData(
                                                    'og_title',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Leave empty to use meta title"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="og_description">
                                            OG Description
                                        </Label>
                                        <Textarea
                                            id="og_description"
                                            value={data.og_description}
                                            onChange={(e) =>
                                                setData(
                                                    'og_description',
                                                    e.target.value,
                                                )
                                            }
                                            rows={3}
                                            placeholder="Leave empty to use meta description"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="og_image">
                                            OG Image URL
                                        </Label>
                                        <Input
                                            id="og_image"
                                            type="url"
                                            value={data.og_image}
                                            onChange={(e) =>
                                                setData(
                                                    'og_image',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="https://example.com/image.jpg"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="og_type">OG Type</Label>
                                        <Input
                                            id="og_type"
                                            value={data.og_type}
                                            onChange={(e) =>
                                                setData(
                                                    'og_type',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="website, article, etc."
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="twitter" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Twitter Card Tags</CardTitle>
                                    <CardDescription>
                                        Twitter sharing preview
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="twitter_card">
                                            Twitter Card Type
                                        </Label>
                                        <Input
                                            id="twitter_card"
                                            value={data.twitter_card}
                                            onChange={(e) =>
                                                setData(
                                                    'twitter_card',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="summary_large_image"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="twitter_title">
                                            Twitter Title
                                        </Label>
                                        <Input
                                            id="twitter_title"
                                            value={data.twitter_title}
                                            onChange={(e) =>
                                                setData(
                                                    'twitter_title',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Leave empty to use OG title"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="twitter_description">
                                            Twitter Description
                                        </Label>
                                        <Textarea
                                            id="twitter_description"
                                            value={data.twitter_description}
                                            onChange={(e) =>
                                                setData(
                                                    'twitter_description',
                                                    e.target.value,
                                                )
                                            }
                                            rows={3}
                                            placeholder="Leave empty to use OG description"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="twitter_image">
                                            Twitter Image URL
                                        </Label>
                                        <Input
                                            id="twitter_image"
                                            type="url"
                                            value={data.twitter_image}
                                            onChange={(e) =>
                                                setData(
                                                    'twitter_image',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="https://example.com/image.jpg"
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="advanced" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Advanced Settings</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="robots">
                                            Robots Meta Tag
                                        </Label>
                                        <Input
                                            id="robots"
                                            value={data.robots}
                                            onChange={(e) =>
                                                setData(
                                                    'robots',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="index, follow"
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            Examples: index, follow | noindex,
                                            nofollow | index, nofollow
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>

                    <div className="flex justify-end gap-4">
                        <Link href="/management/cms/seo">
                            <Button type="button" variant="outline">
                                Cancel
                            </Button>
                        </Link>
                        <Button type="submit" disabled={processing}>
                            <Save className="mr-2 h-4 w-4" />
                            Save SEO Settings
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
