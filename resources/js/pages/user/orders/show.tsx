import { Head, Link } from '@inertiajs/react';
import UserLayout from '@/layouts/user-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Gift } from 'lucide-react';
import { cn } from '@/lib/utils';

interface OrderItem {
    id: number;
    product_name: string;
    quantity: number;
    formatted_unit_price: string;
    formatted_total: string;
    product?: {
        id: number;
        slug: string;
        name: string;
        featured_image_url?: string;
    };
}

interface Order {
    id: number;
    order_number: string;
    status: string;
    status_label: string;
    payment_status_label: string;
    formatted_subtotal: string;
    formatted_shipping_cost: string;
    formatted_total: string;
    created_at: string;
    items: OrderItem[];
}

interface GiftCardItem {
    id: string;
    code: string;
    name: string;
    original_amount: number;
    formatted_amount: string;
    is_gift: boolean;
    recipient_email: string | null;
    status: string;
}

interface UserOrderShowProps {
    order: Order;
    giftCards?: GiftCardItem[];
}

const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    processing: 'bg-blue-100 text-blue-800',
    shipped: 'bg-indigo-100 text-indigo-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    refunded: 'bg-gray-100 text-gray-800',
};

export default function UserOrderShow({ order, giftCards = [] }: UserOrderShowProps) {
    return (
        <UserLayout>
            <Head title={`Order ${order.order_number}`} />

            <div className="space-y-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <Link href="/user/orders">
                            <Button variant="ghost" size="sm">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Orders
                            </Button>
                        </Link>
                        <h1 className="text-3xl font-bold text-gray-900 mt-4">Order Details</h1>
                        <p className="mt-2 text-gray-600">Order #{order.order_number}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className={cn("px-3 py-1 rounded-full text-sm font-medium", statusColors[order.status])}>
                            {order.status_label}
                        </span>
                        <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                            {order.payment_status_label}
                        </span>
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                    <div className="md:col-span-2 space-y-6">
                        {/* Order Items */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Order Items</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {order.items.map((item) => (
                                        <div key={item.id} className="flex items-center gap-4 border-b pb-4 last:border-0 last:pb-0">
                                            {item.product?.featured_image_url && (
                                                <img
                                                    src={item.product.featured_image_url}
                                                    alt={item.product_name}
                                                    className="h-16 w-16 rounded object-cover"
                                                />
                                            )}
                                            <div className="flex-1">
                                                <h4 className="font-medium">{item.product_name}</h4>
                                                <p className="text-sm text-muted-foreground">
                                                    Quantity: {item.quantity}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold">{item.formatted_total}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {item.formatted_unit_price} each
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                    {giftCards.map((giftCard) => (
                                        <div key={giftCard.id} className="flex items-center gap-4 border-b pb-4 last:border-0 last:pb-0">
                                            <div className="flex h-16 w-16 items-center justify-center rounded bg-primary/10">
                                                <Gift className="h-8 w-8 text-primary" />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-medium">{giftCard.name}</h4>
                                                <p className="text-sm text-muted-foreground">
                                                    Code: {giftCard.code}
                                                </p>
                                                {giftCard.is_gift && giftCard.recipient_email && (
                                                    <p className="text-sm text-muted-foreground">
                                                        Gift for: {giftCard.recipient_email}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold">{giftCard.formatted_amount}</p>
                                                <Badge variant={giftCard.is_gift ? 'secondary' : 'default'} className="mt-1">
                                                    {giftCard.is_gift ? 'Gift' : 'For Self'}
                                                </Badge>
                                            </div>
                                        </div>
                                    ))}
                                    {order.items.length === 0 && giftCards.length === 0 && (
                                        <p className="text-center text-muted-foreground py-4">No items in this order</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-6">
                        {/* Order Summary */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Order Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Subtotal</span>
                                    <span>{order.formatted_subtotal}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Shipping</span>
                                    <span>{order.formatted_shipping_cost}</span>
                                </div>
                                <div className="border-t pt-4 flex justify-between font-semibold text-lg">
                                    <span>Total</span>
                                    <span>{order.formatted_total}</span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Order Date */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Order Date</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p>{new Date(order.created_at).toLocaleString()}</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}

