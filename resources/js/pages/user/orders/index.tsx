import { Head, Link, router } from '@inertiajs/react';
import UserLayout from '@/layouts/user-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Package, ArrowRight, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Order {
    id: number;
    order_number: string;
    status: string;
    status_label: string;
    payment_status_label: string;
    formatted_total: string;
    created_at: string;
    seller: {
        id: number;
        name: string;
    };
    items: Array<{
        id: number;
        product_name: string;
        quantity: number;
    }>;
}

interface UserOrdersProps {
    orders: {
        data: Order[];
        links: any;
        meta: any;
    };
    filters: {
        status: string;
    };
    statuses: Array<{
        value: string;
        label: string;
    }>;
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

export default function UserOrders({ orders, filters, statuses }: UserOrdersProps) {
    const handleStatusFilter = (value: string) => {
        // Convert "all" to empty string for the filter
        const statusValue = value === 'all' ? '' : value;
        router.get('/user/orders', { status: statusValue }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Convert empty string to "all" for the Select value
    const selectValue = filters.status || 'all';

    return (
        <UserLayout>
            <Head title="My Orders" />

            <div className="space-y-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">My Orders</h1>
                        <p className="mt-2 text-gray-600">View and track your orders.</p>
                    </div>
                    <Select value={selectValue} onValueChange={handleStatusFilter}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Orders</SelectItem>
                            {statuses.map((status) => (
                                <SelectItem key={status.value} value={status.value}>
                                    {status.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {orders.data.length > 0 ? (
                    <div className="space-y-4">
                        {orders.data.map((order) => (
                            <Card key={order.id}>
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-4 mb-2">
                                                <h3 className="text-lg font-semibold">{order.order_number}</h3>
                                                <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-medium", statusColors[order.status])}>
                                                    {order.status_label}
                                                </span>
                                                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                    {order.payment_status_label}
                                                </span>
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                {order.items.length} item(s) from {order.seller.name}
                                            </p>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                Ordered on {new Date(order.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="text-right">
                                                <p className="text-lg font-semibold">{order.formatted_total}</p>
                                            </div>
                                            <Link href={`/user/orders/${order.id}`}>
                                                <Button variant="outline" size="sm">
                                                    <Eye className="mr-2 h-4 w-4" />
                                                    View Details
                                                </Button>
                                            </Link>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                            <h3 className="text-lg font-semibold mb-2">No orders found</h3>
                            <p className="text-muted-foreground mb-4">
                                {filters.status ? 'No orders match your filter criteria.' : "You haven't placed any orders yet."}
                            </p>
                            {!filters.status && (
                                <Link href="/shop">
                                    <Button>Start Shopping</Button>
                                </Link>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </UserLayout>
    );
}

