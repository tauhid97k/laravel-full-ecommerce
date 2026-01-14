import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import {
    ArrowDownRight,
    ArrowUpRight,
    Package,
    ShoppingCart,
    TrendingUp,
    Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

interface DashboardProps {
    stats: {
        orders: {
            total: number;
            pending: number;
            processing: number;
            completed: number;
            cancelled: number;
        };
        revenue: {
            total: number;
            today: number;
            this_month: number;
            last_month: number;
            growth: number;
        };
        products: {
            total: number;
            active: number;
            out_of_stock: number;
            low_stock: number;
        };
        users: {
            total: number;
            new_today: number;
            new_this_month: number;
        };
    };
    charts: {
        order_trends: Array<{
            date: string;
            orders: number;
            revenue: number;
        }>;
        revenue_by_payment_method: Array<{
            method: string;
            revenue: number;
            orders: number;
        }>;
        order_status_distribution: Array<{
            status: string;
            label: string;
            count: number;
            percentage: number;
        }>;
    };
    recent_orders: Array<{
        id: number;
        order_number: string;
        buyer: { name: string; email: string } | null;
        seller: { name: string } | null;
        status: string;
        status_label: string;
        payment_status: string;
        payment_status_label: string;
        total: number;
        formatted_total: string;
        items_count: number;
        created_at: string;
        created_at_human: string;
    }>;
}

function formatCurrency(amount: number): string {
    return `KShs ${amount.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function getStatusColor(status: string): string {
    const colors: Record<string, string> = {
        pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
        confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
        processing: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
        shipped: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
        delivered: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
        cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    };
    return colors[status.toLowerCase()] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
}

function getPaymentStatusColor(status: string): string {
    const colors: Record<string, string> = {
        pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
        paid: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
        failed: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
        refunded: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
    };
    return colors[status.toLowerCase()] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
}

export default function Dashboard({
    stats,
    charts,
    recent_orders,
}: DashboardProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-6">
                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Revenue
                            </CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {formatCurrency(stats.revenue.total)}
                            </div>
                            <div className="flex items-center text-xs text-muted-foreground">
                                {stats.revenue.growth >= 0 ? (
                                    <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
                                ) : (
                                    <ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
                                )}
                                <span
                                    className={
                                        stats.revenue.growth >= 0
                                            ? 'text-green-500'
                                            : 'text-red-500'
                                    }
                                >
                                    {Math.abs(stats.revenue.growth)}%
                                </span>
                                <span className="ml-1">from last month</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Orders
                            </CardTitle>
                            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.orders.total.toLocaleString()}
                            </div>
                            <div className="text-xs text-muted-foreground">
                                {stats.orders.pending} pending,{' '}
                                {stats.orders.processing} processing
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Products
                            </CardTitle>
                            <Package className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.products.total.toLocaleString()}
                            </div>
                            <div className="text-xs text-muted-foreground">
                                {stats.products.active} active,{' '}
                                {stats.products.out_of_stock} out of stock
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Users
                            </CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.users.total.toLocaleString()}
                            </div>
                            <div className="text-xs text-muted-foreground">
                                {stats.users.new_this_month} new this month
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Charts */}
                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Order Trends (Last 30 Days)</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <AreaChart data={charts.order_trends}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis
                                        dataKey="date"
                                        tickFormatter={(value) =>
                                            new Date(value).toLocaleDateString(
                                                'en-US',
                                                {
                                                    month: 'short',
                                                    day: 'numeric',
                                                },
                                            )
                                        }
                                    />
                                    <YAxis yAxisId="left" />
                                    <YAxis
                                        yAxisId="right"
                                        orientation="right"
                                    />
                                    <Tooltip
                                        formatter={(value: number, name: string) => {
                                            if (name === 'revenue') {
                                                return formatCurrency(value);
                                            }
                                            return value;
                                        }}
                                        labelFormatter={(label) =>
                                            new Date(label).toLocaleDateString()
                                        }
                                    />
                                    <Legend />
                                    <Area
                                        yAxisId="left"
                                        type="monotone"
                                        dataKey="orders"
                                        stroke="#8884d8"
                                        fill="#8884d8"
                                        fillOpacity={0.6}
                                        name="Orders"
                                    />
                                    <Area
                                        yAxisId="right"
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#82ca9d"
                                        fill="#82ca9d"
                                        fillOpacity={0.6}
                                        name="Revenue"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Revenue by Payment Method</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={charts.revenue_by_payment_method}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="method" />
                                    <YAxis />
                                    <Tooltip
                                        formatter={(value: number) =>
                                            formatCurrency(value)
                                        }
                                    />
                                    <Legend />
                                    <Bar
                                        dataKey="revenue"
                                        fill="#8884d8"
                                        name="Revenue"
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Order Status Distribution</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={charts.order_status_distribution}
                                        dataKey="count"
                                        nameKey="label"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={80}
                                        label={(entry) =>
                                            `${entry.label}: ${entry.count}`
                                        }
                                    />
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Quick Stats</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Today's Revenue
                                    </span>
                                    <span className="font-medium">
                                        {formatCurrency(stats.revenue.today)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        This Month's Revenue
                                    </span>
                                    <span className="font-medium">
                                        {formatCurrency(
                                            stats.revenue.this_month,
                                        )}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Completed Orders
                                    </span>
                                    <span className="font-medium">
                                        {stats.orders.completed.toLocaleString()}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Low Stock Products
                                    </span>
                                    <span className="font-medium text-orange-600">
                                        {stats.products.low_stock.toLocaleString()}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        New Users Today
                                    </span>
                                    <span className="font-medium">
                                        {stats.users.new_today.toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Recent Orders Table */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Recent Orders</CardTitle>
                            <Link
                                href="/management/orders"
                                className="text-sm text-primary hover:underline"
                            >
                                View All
                            </Link>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Order #</TableHead>
                                    <TableHead>Buyer</TableHead>
                                    <TableHead>Seller</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Payment</TableHead>
                                    <TableHead>Items</TableHead>
                                    <TableHead>Total</TableHead>
                                    <TableHead>Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recent_orders.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={8}
                                            className="text-center text-muted-foreground"
                                        >
                                            No orders found
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    recent_orders.map((order) => (
                                        <TableRow key={order.id}>
                                            <TableCell className="font-medium">
                                                <Link
                                                    href={`/management/orders/${order.id}`}
                                                    className="hover:underline text-primary"
                                                >
                                                    {order.order_number}
                                                </Link>
                                            </TableCell>
                                            <TableCell>
                                                {order.buyer ? (
                                                    <div>
                                                        <div className="font-medium">
                                                            {order.buyer.name}
                                                        </div>
                                                        <div className="text-xs text-muted-foreground">
                                                            {order.buyer.email}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="text-muted-foreground">
                                                        N/A
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {order.seller ? (
                                                    <span className="font-medium">
                                                        {order.seller.name}
                                                    </span>
                                                ) : (
                                                    <span className="text-muted-foreground">
                                                        N/A
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    className={getStatusColor(
                                                        order.status,
                                                    )}
                                                >
                                                    {order.status_label}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    className={getPaymentStatusColor(
                                                        order.payment_status,
                                                    )}
                                                >
                                                    {order.payment_status_label}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {order.items_count}
                                            </TableCell>
                                            <TableCell className="font-medium">
                                                {order.formatted_total}
                                            </TableCell>
                                            <TableCell className="text-sm text-muted-foreground">
                                                {order.created_at_human}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
