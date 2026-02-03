<?php

namespace App\Http\Controllers\User;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserDashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $totalOrders = Order::where('user_id', $user->id)->count();
        $pendingOrders = Order::where('user_id', $user->id)
            ->where('status', OrderStatus::PENDING)
            ->count();
        $processingOrders = Order::where('user_id', $user->id)
            ->whereIn('status', [OrderStatus::CONFIRMED, OrderStatus::PROCESSING, OrderStatus::SHIPPED])
            ->count();
        $deliveredOrders = Order::where('user_id', $user->id)
            ->where('status', OrderStatus::DELIVERED)
            ->count();

        $recentOrders = Order::where('user_id', $user->id)
            ->with(['seller:id,name', 'items:id,order_id,product_name,quantity'])
            ->latest()
            ->limit(5)
            ->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'status' => $order->status->value,
                    'status_label' => $order->status_label,
                    'total' => $order->total,
                    'formatted_total' => $order->formatted_total,
                    'created_at' => $order->created_at,
                    'seller' => $order->seller,
                    'items_count' => $order->items->count(),
                ];
            });

        return Inertia::render('user/dashboard/index', [
            'stats' => [
                'total_orders' => $totalOrders,
                'pending_orders' => $pendingOrders,
                'processing_orders' => $processingOrders,
                'delivered_orders' => $deliveredOrders,
            ],
            'recent_orders' => $recentOrders,
        ]);
    }
}

