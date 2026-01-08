<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        // Order Statistics
        $totalOrders = Order::count();
        $pendingOrders = Order::where('status', OrderStatus::PENDING)->count();
        $processingOrders = Order::whereIn('status', [OrderStatus::CONFIRMED, OrderStatus::PROCESSING])->count();
        $completedOrders = Order::where('status', OrderStatus::DELIVERED)->count();
        $cancelledOrders = Order::where('status', OrderStatus::CANCELLED)->count();

        // Revenue Statistics
        $totalRevenue = Order::where('payment_status', PaymentStatus::PAID)
            ->sum('total');
        $todayRevenue = Order::where('payment_status', PaymentStatus::PAID)
            ->whereDate('created_at', today())
            ->sum('total');
        $thisMonthRevenue = Order::where('payment_status', PaymentStatus::PAID)
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->sum('total');
        $lastMonthRevenue = Order::where('payment_status', PaymentStatus::PAID)
            ->whereMonth('created_at', now()->subMonth()->month)
            ->whereYear('created_at', now()->subMonth()->year)
            ->sum('total');

        // Product Statistics
        $totalProducts = Product::count();
        $activeProducts = Product::where('status', 'active')->count();
        $outOfStockProducts = Product::where('stock_count', 0)->count();
        $lowStockProducts = Product::where('stock_count', '>', 0)
            ->where('stock_count', '<=', 10)
            ->count();

        // User Statistics
        $totalUsers = User::count();
        $newUsersToday = User::whereDate('created_at', today())->count();
        $newUsersThisMonth = User::whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->count();

        // Order Trends (Last 30 days)
        $paidStatus = PaymentStatus::PAID->value;
        $orderTrends = DB::table('orders')
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('COUNT(*) as count'),
                DB::raw("SUM(CASE WHEN payment_status = ? THEN total ELSE 0 END) as revenue")
            )
            ->where('created_at', '>=', now()->subDays(30))
            ->groupBy('date')
            ->orderBy('date')
            ->setBindings([$paidStatus], 'select')
            ->get()
            ->map(function ($item) {
                return [
                    'date' => $item->date,
                    'orders' => (int) $item->count,
                    'revenue' => (float) ($item->revenue / 100), // Convert from cents to currency
                ];
            });

        // Revenue by Payment Method (Last 30 days)
        $revenueByPaymentMethod = DB::table('orders')
            ->select(
                'payment_method',
                DB::raw('SUM(CASE WHEN payment_status = ? THEN total ELSE 0 END) as revenue'),
                DB::raw('COUNT(*) as count')
            )
            ->where('created_at', '>=', now()->subDays(30))
            ->groupBy('payment_method')
            ->setBindings([$paidStatus], 'select')
            ->get()
            ->map(function ($item) {
                return [
                    'method' => $item->payment_method ?? 'unknown',
                    'revenue' => (float) ($item->revenue / 100),
                    'orders' => (int) $item->count,
                ];
            });

        // Order Status Distribution
        $orderStatusDistribution = collect(OrderStatus::cases())->map(function ($status) use ($totalOrders) {
            $count = Order::where('status', $status)->count();
            return [
                'status' => $status->value,
                'label' => $status->label(),
                'count' => $count,
                'percentage' => $totalOrders > 0 ? round(($count / $totalOrders) * 100, 1) : 0,
            ];
        });

        // Recent Orders
        $recentOrders = Order::with(['buyer:id,name,email', 'seller:id,name', 'items:id,order_id,product_name,quantity,unit_price,total'])
            ->latest()
            ->limit(10)
            ->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'buyer' => $order->buyer ? [
                        'name' => $order->buyer->name,
                        'email' => $order->buyer->email,
                    ] : null,
                    'seller' => $order->seller ? [
                        'name' => $order->seller->name,
                    ] : null,
                    'status' => $order->status->value,
                    'status_label' => $order->status_label,
                    'payment_status' => $order->payment_status->value,
                    'payment_status_label' => $order->payment_status_label,
                    'total' => $order->total,
                    'formatted_total' => $order->formatted_total,
                    'items_count' => $order->items->count(),
                    'created_at' => $order->created_at->format('Y-m-d H:i:s'),
                    'created_at_human' => $order->created_at->diffForHumans(),
                ];
            });

        return Inertia::render('dashboard/index', [
            'stats' => [
                'orders' => [
                    'total' => $totalOrders,
                    'pending' => $pendingOrders,
                    'processing' => $processingOrders,
                    'completed' => $completedOrders,
                    'cancelled' => $cancelledOrders,
                ],
                'revenue' => [
                    'total' => $totalRevenue / 100, // Convert from cents
                    'today' => $todayRevenue / 100,
                    'this_month' => $thisMonthRevenue / 100,
                    'last_month' => $lastMonthRevenue / 100,
                    'growth' => $lastMonthRevenue > 0 
                        ? round((($thisMonthRevenue - $lastMonthRevenue) / $lastMonthRevenue) * 100, 1)
                        : 0,
                ],
                'products' => [
                    'total' => $totalProducts,
                    'active' => $activeProducts,
                    'out_of_stock' => $outOfStockProducts,
                    'low_stock' => $lowStockProducts,
                ],
                'users' => [
                    'total' => $totalUsers,
                    'new_today' => $newUsersToday,
                    'new_this_month' => $newUsersThisMonth,
                ],
            ],
            'charts' => [
                'order_trends' => $orderTrends,
                'revenue_by_payment_method' => $revenueByPaymentMethod,
                'order_status_distribution' => $orderStatusDistribution,
            ],
            'recent_orders' => $recentOrders,
        ]);
    }
}
