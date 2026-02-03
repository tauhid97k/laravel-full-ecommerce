import { Head, Link, router } from '@inertiajs/react';
import UserLayout from '@/layouts/user-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Package, Eye, ShoppingBag, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Order {
    id: number;
    order_number: string;
    status: string;
    status_label: string;
    payment_status_label: string;
    formatted_total: string;
    created_at: string;
    items: Array<{
        id: number;
        product_name: string;
        quantity: number;
    }>;
}

interface UserOrdersProps {
    orders: {
        data: Order[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        meta: {
            current_page: number;
            last_page: number;
            from: number;
            to: number;
            total: number;
            per_page: number;
        };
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
    pending: 'bg-amber-100 text-amber-800',
    confirmed: 'bg-blue-100 text-blue-800',
    processing: 'bg-cyan-100 text-cyan-800',
    shipped: 'bg-indigo-100 text-indigo-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    refunded: 'bg-gray-100 text-gray-800',
};

const paymentStatusColors: Record<string, string> = {
    paid: 'bg-green-100 text-green-800',
    unpaid: 'bg-red-100 text-red-800',
};

export default function UserOrders({ orders, filters, statuses }: UserOrdersProps) {
    const handleStatusFilter = (value: string) => {
        const statusValue = value === 'all' ? '' : value;
        router.get('/user/orders', { status: statusValue }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handlePerPageChange = (value: string) => {
        router.get('/user/orders', {
            status: filters.status || '',
            per_page: value
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const selectValue = filters.status || 'all';
    const totalQuantity = (items: Order['items']) => items.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <UserLayout>
            <Head title="My Orders" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
                        <p className="mt-1 text-sm text-gray-500">
                            {orders.meta?.total || orders.data.length} order{(orders.meta?.total || orders.data.length) !== 1 ? 's' : ''} placed
                        </p>
                    </div>
                    <Select value={selectValue} onValueChange={handleStatusFilter}>
                        <SelectTrigger className="w-full sm:w-[180px]">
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
                    <Card>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-gray-50">
                                        <TableHead className="font-semibold">Order #</TableHead>
                                        <TableHead className="font-semibold">Date</TableHead>
                                        <TableHead className="font-semibold">Items</TableHead>
                                        <TableHead className="font-semibold">Status</TableHead>
                                        <TableHead className="font-semibold">Payment</TableHead>
                                        <TableHead className="font-semibold text-right">Total</TableHead>
                                        <TableHead className="font-semibold text-center">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {orders.data.map((order) => (
                                        <TableRow key={order.id} className="hover:bg-gray-50">
                                            <TableCell className="font-medium">
                                                {order.order_number}
                                            </TableCell>
                                            <TableCell className="text-gray-600">
                                                {new Date(order.created_at).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-gray-900">{totalQuantity(order.items)} item{totalQuantity(order.items) !== 1 ? 's' : ''}</span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={cn(
                                                    "inline-flex px-2 py-1 rounded-full text-xs font-medium",
                                                    statusColors[order.status] || 'bg-gray-100 text-gray-800'
                                                )}>
                                                    {order.status_label}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={cn(
                                                    "inline-flex px-2 py-1 rounded-full text-xs font-medium",
                                                    order.payment_status_label.toLowerCase() === 'paid'
                                                        ? paymentStatusColors.paid
                                                        : paymentStatusColors.unpaid
                                                )}>
                                                    {order.payment_status_label}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right font-semibold text-[#6D182F]">
                                                {order.formatted_total}
                                            </TableCell>
                                            <TableCell className="text-center">
                                                <Link href={`/user/orders/${order.id}`}>
                                                    <Button variant="outline" size="sm">
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-col gap-4 p-4 border-t sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-4">
                                <p className="text-sm text-gray-600">
                                    Showing {orders.meta?.from || 1} to {orders.meta?.to || orders.data.length} of {orders.meta?.total || orders.data.length} orders
                                </p>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-gray-600">Per page:</span>
                                    <Select
                                        value={String(orders.meta?.per_page || 10)}
                                        onValueChange={handlePerPageChange}
                                    >
                                        <SelectTrigger className="w-[70px] h-8">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="5">5</SelectItem>
                                            <SelectItem value="10">10</SelectItem>
                                            <SelectItem value="25">25</SelectItem>
                                            <SelectItem value="50">50</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {orders.meta && orders.meta.last_page > 1 && (
                                <div className="flex items-center gap-1">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={orders.meta.current_page === 1}
                                        onClick={() => {
                                            const prevLink = orders.links.find(l => l.label.includes('Previous'));
                                            if (prevLink?.url) {
                                                router.get(prevLink.url, {}, { preserveState: true, preserveScroll: true });
                                            }
                                        }}
                                    >
                                        <ChevronLeft className="h-4 w-4 mr-1" />
                                        Prev
                                    </Button>

                                    <div className="hidden sm:flex items-center gap-1">
                                        {orders.links.slice(1, -1).map((link, index) => (
                                            <Button
                                                key={index}
                                                variant={link.active ? 'default' : 'outline'}
                                                size="sm"
                                                className={cn(
                                                    "min-w-[36px]",
                                                    link.active && "bg-[#6D182F] hover:bg-[#5a1427]"
                                                )}
                                                disabled={!link.url}
                                                onClick={() => {
                                                    if (link.url) {
                                                        router.get(link.url, {}, { preserveState: true, preserveScroll: true });
                                                    }
                                                }}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ))}
                                    </div>

                                    <span className="sm:hidden text-sm text-gray-600 px-2">
                                        Page {orders.meta.current_page} of {orders.meta.last_page}
                                    </span>

                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={orders.meta.current_page === orders.meta.last_page}
                                        onClick={() => {
                                            const nextLink = orders.links.find(l => l.label.includes('Next'));
                                            if (nextLink?.url) {
                                                router.get(nextLink.url, {}, { preserveState: true, preserveScroll: true });
                                            }
                                        }}
                                    >
                                        Next
                                        <ChevronRight className="h-4 w-4 ml-1" />
                                    </Button>
                                </div>
                            )}
                        </div>
                    </Card>
                ) : (
                    <Card className="border-dashed">
                        <CardContent className="py-16 text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                                <Package className="h-8 w-8 text-gray-400" />
                            </div>
                            <h3 className="mt-4 text-lg font-semibold text-gray-900">No orders found</h3>
                            <p className="mt-2 text-sm text-gray-500 max-w-sm mx-auto">
                                {filters.status
                                    ? 'No orders match your filter criteria. Try selecting a different status.'
                                    : "You haven't placed any orders yet. Start shopping to see your orders here."}
                            </p>
                            {!filters.status && (
                                <Link href="/shop" className="mt-6 inline-block">
                                    <Button className="bg-[#6D182F] hover:bg-[#5a1427]">
                                        <ShoppingBag className="mr-2 h-4 w-4" />
                                        Start Shopping
                                    </Button>
                                </Link>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </UserLayout>
    );
}

