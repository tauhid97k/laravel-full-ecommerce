import { Head, Link } from '@inertiajs/react';
import UserLayout from '@/layouts/user-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Clock, CheckCircle, Truck, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface OrderStats {
    total_orders: number;
    pending_orders: number;
    processing_orders: number;
    delivered_orders: number;
}

interface RecentOrder {
    id: number;
    order_number: string;
    status: string;
    status_label: string;
    total: number;
    formatted_total: string;
    created_at: string;
    seller: {
        id: number;
        name: string;
    };
    items_count: number;
}

interface UserDashboardProps {
    stats: OrderStats;
    recent_orders: RecentOrder[];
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

export default function UserDashboard({ stats, recent_orders }: UserDashboardProps) {
    return (
        <UserLayout>
            <Head title="My Dashboard" />

                    <div className="space-y-6">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">My Dashboard</h1>
                    <p className="mt-2 text-gray-600">Welcome back! Here's an overview of your account.</p>
                </div>

                {/* Stats Cards */}
                <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                            <Package className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total_orders}</div>
                            <p className="text-xs text-muted-foreground">All time orders</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.pending_orders}</div>
                            <p className="text-xs text-muted-foreground">Awaiting confirmation</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Processing Orders</CardTitle>
                            <Truck className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.processing_orders}</div>
                            <p className="text-xs text-muted-foreground">Confirmed & in progress</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Delivered Orders</CardTitle>
                            <CheckCircle className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.delivered_orders}</div>
                            <p className="text-xs text-muted-foreground">Successfully completed</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Recent Orders */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Recent Orders</CardTitle>
                        <Link href="/user/orders">
                            <Button variant="outline" size="sm">
                                View All <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                    </CardHeader>
                    <CardContent>
                        {recent_orders.length > 0 ? (
                            <div className="space-y-4">
                                {recent_orders.map((order) => (
                                    <Link href={`/user/orders/${order.id}`} key={order.id} className="block">
                                        <div className="flex items-center justify-between rounded-lg border p-4 hover:bg-gray-50 transition-colors">
                                            <div>
                                                <div className="font-semibold">{order.order_number}</div>
                                                <div className="text-sm text-muted-foreground">
                                                    {order.items_count} items from {order.seller?.name}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-medium", statusColors[order.status])}>
                                                    {order.status_label}
                                                </span>
                                                <span className="font-semibold">{order.formatted_total}</span>
                                                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <p className="text-center text-gray-500 py-4">No recent orders found.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </UserLayout>
    );
}

