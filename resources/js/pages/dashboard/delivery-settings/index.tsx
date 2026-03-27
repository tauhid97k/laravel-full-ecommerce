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
import { Switch } from '@/components/ui/switch';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Globe, Package, Truck } from 'lucide-react';
import { toast } from 'sonner';

interface Setting {
    value: string | number | boolean;
    type: string;
    group: string;
    label: string;
    description: string;
}

interface Props {
    settings: Record<string, Setting>;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/management/dashboard' },
    { title: 'Delivery Settings', href: '/management/delivery-settings' },
];

export default function DeliverySettings({ settings }: Props) {
    const { data, setData, put, processing } = useForm({
        // Store Pickup
        store_pickup_enabled: Boolean(
            settings.store_pickup_enabled?.value ?? true,
        ),
        store_pickup_fee: Number(settings.store_pickup_fee?.value ?? 0),
        // Nairobi
        nairobi_enabled: Boolean(settings.nairobi_enabled?.value ?? true),
        nairobi_free_delivery_threshold: Number(
            settings.nairobi_free_delivery_threshold?.value ?? 600000,
        ),
        nairobi_delivery_fee: Number(
            settings.nairobi_delivery_fee?.value ?? 30000,
        ),
        // Countrywide
        countrywide_enabled: Boolean(
            settings.countrywide_enabled?.value ?? true,
        ),
        countrywide_delivery_fee: Number(
            settings.countrywide_delivery_fee?.value ?? 60000,
        ),
        countrywide_bottle_limit: Number(
            settings.countrywide_bottle_limit?.value ?? 6,
        ),
        countrywide_extra_bottle_fee: Number(
            settings.countrywide_extra_bottle_fee?.value ?? 10000,
        ),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put('/management/delivery-settings', {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Delivery settings saved successfully');
            },
            onError: () => {
                toast.error('Failed to save delivery settings');
            },
        });
    };

    const formatCentsToKES = (cents: number) => {
        return (cents / 100).toLocaleString();
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Delivery Settings" />

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/dashboard">
                            <ArrowLeft />
                        </Link>
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold">
                            Delivery Settings
                        </h1>
                        <p className="text-muted-foreground">
                            Configure delivery options, fees, and conditions for
                            your customers
                        </p>
                    </div>
                    <Button type="submit" disabled={processing}>
                        {processing ? 'Saving...' : 'Save Settings'}
                    </Button>
                </div>

                {/* Store Pickup */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900">
                                <Package className="h-5 w-5 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                                <CardTitle>Store Pickup</CardTitle>
                                <CardDescription>
                                    Allow customers to collect orders directly
                                    from the store
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label>Enable Store Pickup</Label>
                                <p className="text-sm text-muted-foreground">
                                    Customers can choose to pick up their orders
                                </p>
                            </div>
                            <Switch
                                checked={data.store_pickup_enabled}
                                onCheckedChange={(checked) =>
                                    setData('store_pickup_enabled', checked)
                                }
                            />
                        </div>

                        {data.store_pickup_enabled && (
                            <div className="max-w-xs space-y-2">
                                <Label htmlFor="store_pickup_fee">
                                    Pickup Fee (KES)
                                </Label>
                                <Input
                                    id="store_pickup_fee"
                                    type="number"
                                    min="0"
                                    step="100"
                                    value={data.store_pickup_fee / 100}
                                    onChange={(e) =>
                                        setData(
                                            'store_pickup_fee',
                                            Math.round(
                                                parseFloat(
                                                    e.target.value || '0',
                                                ) * 100,
                                            ),
                                        )
                                    }
                                />
                                <p className="text-xs text-muted-foreground">
                                    Set to 0 for free store pickup
                                </p>
                            </div>
                        )}

                        {data.store_pickup_enabled &&
                            data.store_pickup_fee === 0 && (
                                <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-950">
                                    <p className="text-sm text-green-700 dark:text-green-300">
                                        ✓ Store pickup is <strong>FREE</strong>{' '}
                                        for customers
                                    </p>
                                </div>
                            )}
                    </CardContent>
                </Card>

                {/* Inside Nairobi */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900">
                                <Truck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <CardTitle>Inside Nairobi</CardTitle>
                                <CardDescription>
                                    Delivery settings for orders within Nairobi
                                    city
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label>Enable Nairobi Delivery</Label>
                                <p className="text-sm text-muted-foreground">
                                    Allow delivery within Nairobi
                                </p>
                            </div>
                            <Switch
                                checked={data.nairobi_enabled}
                                onCheckedChange={(checked) =>
                                    setData('nairobi_enabled', checked)
                                }
                            />
                        </div>

                        {data.nairobi_enabled && (
                            <>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="nairobi_free_delivery_threshold">
                                            Free Delivery Threshold (KES)
                                        </Label>
                                        <Input
                                            id="nairobi_free_delivery_threshold"
                                            type="number"
                                            min="0"
                                            step="100"
                                            value={
                                                data.nairobi_free_delivery_threshold /
                                                100
                                            }
                                            onChange={(e) =>
                                                setData(
                                                    'nairobi_free_delivery_threshold',
                                                    Math.round(
                                                        parseFloat(
                                                            e.target.value ||
                                                                '0',
                                                        ) * 100,
                                                    ),
                                                )
                                            }
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            Orders above this amount get free
                                            delivery
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="nairobi_delivery_fee">
                                            Delivery Fee (KES)
                                        </Label>
                                        <Input
                                            id="nairobi_delivery_fee"
                                            type="number"
                                            min="0"
                                            step="50"
                                            value={
                                                data.nairobi_delivery_fee / 100
                                            }
                                            onChange={(e) =>
                                                setData(
                                                    'nairobi_delivery_fee',
                                                    Math.round(
                                                        parseFloat(
                                                            e.target.value ||
                                                                '0',
                                                        ) * 100,
                                                    ),
                                                )
                                            }
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            Fee for orders below threshold
                                        </p>
                                    </div>
                                </div>

                                <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950">
                                    <p className="text-sm text-blue-700 dark:text-blue-300">
                                        <strong>Preview:</strong>
                                        <br />• Orders above KES{' '}
                                        {formatCentsToKES(
                                            data.nairobi_free_delivery_threshold,
                                        )}{' '}
                                        — <strong>Free delivery</strong>
                                        <br />• Orders below KES{' '}
                                        {formatCentsToKES(
                                            data.nairobi_free_delivery_threshold,
                                        )}{' '}
                                        — Delivery fee:{' '}
                                        <strong>
                                            KES{' '}
                                            {formatCentsToKES(
                                                data.nairobi_delivery_fee,
                                            )}
                                        </strong>
                                    </p>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* Outside Nairobi (Countrywide) */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900">
                                <Globe className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div>
                                <CardTitle>
                                    Outside Nairobi (Countrywide)
                                </CardTitle>
                                <CardDescription>
                                    Delivery settings for orders outside Nairobi
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label>Enable Countrywide Delivery</Label>
                                <p className="text-sm text-muted-foreground">
                                    Allow delivery outside Nairobi
                                </p>
                            </div>
                            <Switch
                                checked={data.countrywide_enabled}
                                onCheckedChange={(checked) =>
                                    setData('countrywide_enabled', checked)
                                }
                            />
                        </div>

                        {data.countrywide_enabled && (
                            <>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                    <div className="space-y-2">
                                        <Label htmlFor="countrywide_delivery_fee">
                                            Base Delivery Fee (KES)
                                        </Label>
                                        <Input
                                            id="countrywide_delivery_fee"
                                            type="number"
                                            min="0"
                                            step="50"
                                            value={
                                                data.countrywide_delivery_fee /
                                                100
                                            }
                                            onChange={(e) =>
                                                setData(
                                                    'countrywide_delivery_fee',
                                                    Math.round(
                                                        parseFloat(
                                                            e.target.value ||
                                                                '0',
                                                        ) * 100,
                                                    ),
                                                )
                                            }
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            Base fee for countrywide delivery
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="countrywide_bottle_limit">
                                            Bottle Limit
                                        </Label>
                                        <Input
                                            id="countrywide_bottle_limit"
                                            type="number"
                                            min="1"
                                            max="50"
                                            value={
                                                data.countrywide_bottle_limit
                                            }
                                            onChange={(e) =>
                                                setData(
                                                    'countrywide_bottle_limit',
                                                    parseInt(
                                                        e.target.value || '1',
                                                    ),
                                                )
                                            }
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            Max bottles included in base fee
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="countrywide_extra_bottle_fee">
                                            Extra Bottle Fee (KES)
                                        </Label>
                                        <Input
                                            id="countrywide_extra_bottle_fee"
                                            type="number"
                                            min="0"
                                            step="50"
                                            value={
                                                data.countrywide_extra_bottle_fee /
                                                100
                                            }
                                            onChange={(e) =>
                                                setData(
                                                    'countrywide_extra_bottle_fee',
                                                    Math.round(
                                                        parseFloat(
                                                            e.target.value ||
                                                                '0',
                                                        ) * 100,
                                                    ),
                                                )
                                            }
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            Additional fee per extra bottle
                                        </p>
                                    </div>
                                </div>

                                <div className="rounded-lg border border-purple-200 bg-purple-50 p-4 dark:border-purple-800 dark:bg-purple-950">
                                    <p className="text-sm text-purple-700 dark:text-purple-300">
                                        <strong>Preview:</strong>
                                        <br />• Delivery fee:{' '}
                                        <strong>
                                            KES{' '}
                                            {formatCentsToKES(
                                                data.countrywide_delivery_fee,
                                            )}
                                        </strong>{' '}
                                        for up to{' '}
                                        {data.countrywide_bottle_limit} bottles
                                        <br />• Additional{' '}
                                        <strong>
                                            KES{' '}
                                            {formatCentsToKES(
                                                data.countrywide_extra_bottle_fee,
                                            )}
                                        </strong>{' '}
                                        per bottle above{' '}
                                        {data.countrywide_bottle_limit}
                                    </p>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* Summary Card */}
                <Card className="border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 dark:border-amber-800 dark:from-amber-950 dark:to-orange-950">
                    <CardHeader>
                        <CardTitle className="text-amber-800 dark:text-amber-200">
                            Delivery Options Summary
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <div className="flex items-start gap-3">
                                <Package className="mt-0.5 h-5 w-5 text-amber-600" />
                                <div>
                                    <p className="font-medium text-amber-800 dark:text-amber-200">
                                        Store Pickup
                                    </p>
                                    <p className="text-sm text-amber-700 dark:text-amber-300">
                                        {data.store_pickup_enabled
                                            ? data.store_pickup_fee === 0
                                                ? 'Free'
                                                : `KES ${formatCentsToKES(data.store_pickup_fee)}`
                                            : 'Disabled'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Truck className="mt-0.5 h-5 w-5 text-amber-600" />
                                <div>
                                    <p className="font-medium text-amber-800 dark:text-amber-200">
                                        Inside Nairobi
                                    </p>
                                    <p className="text-sm text-amber-700 dark:text-amber-300">
                                        {data.nairobi_enabled
                                            ? `Free above KES ${formatCentsToKES(data.nairobi_free_delivery_threshold)}, otherwise KES ${formatCentsToKES(data.nairobi_delivery_fee)}`
                                            : 'Disabled'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Globe className="mt-0.5 h-5 w-5 text-amber-600" />
                                <div>
                                    <p className="font-medium text-amber-800 dark:text-amber-200">
                                        Outside Nairobi
                                    </p>
                                    <p className="text-sm text-amber-700 dark:text-amber-300">
                                        {data.countrywide_enabled
                                            ? `KES ${formatCentsToKES(data.countrywide_delivery_fee)} (up to ${data.countrywide_bottle_limit} bottles)`
                                            : 'Disabled'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Save Button */}
                <div className="flex justify-end">
                    <Button type="submit" disabled={processing} size="lg">
                        {processing ? 'Saving...' : 'Save All Settings'}
                    </Button>
                </div>
            </form>
        </AppLayout>
    );
}
