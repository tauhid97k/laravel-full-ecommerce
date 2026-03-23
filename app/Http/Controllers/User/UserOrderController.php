<?php

namespace App\Http\Controllers\User;

use App\Enums\OrderStatus;
use App\Helpers\PaginationHelper;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\GiftCard;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserOrderController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $orders = Order::query()
            ->select([
                'id', 'order_number', 'seller_id', 'subtotal', 'shipping_cost', 'total',
                'status', 'payment_status', 'payment_method', 'created_at'
            ])
            ->with(['seller:id,name', 'items:id,order_id,product_name,quantity,unit_price,total'])
            ->where('user_id', $user->id)
            ->when($request->filled('status'), function ($query) use ($request) {
                $query->where('status', $request->get('status'));
            })
            ->latest()
            ->paginate(PaginationHelper::getPerPage($request->get('per_page'), 10))
            ->withQueryString();

        $orders->through(function ($order) {
            $order->formatted_total = $order->formatted_total;
            $order->status_label = $order->status_label;
            $order->payment_status_label = $order->payment_status_label;
            return $order;
        });

        return Inertia::render('user/orders/index', [
            'orders' => $orders,
            'filters' => [
                'status' => $request->get('status', ''),
            ],
            'statuses' => collect(OrderStatus::cases())->map(fn($s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ]),
        ]);
    }

    public function show(Request $request, Order $order): Response
    {
        if ($order->user_id !== $request->user()->id) {
            abort(403);
        }

        $order->load([
            'seller:id,name',
            'items.product:id,slug,name',
            'items.product.media',
        ]);

        $order->formatted_subtotal = $order->formatted_subtotal;
        $order->formatted_shipping_cost = $order->formatted_shipping_cost;
        $order->formatted_total = $order->formatted_total;
        $order->status_label = $order->status_label;
        $order->payment_status_label = $order->payment_status_label;

        $order->items->transform(function ($item) {
            $item->formatted_unit_price = $item->formatted_unit_price;
            $item->formatted_total = $item->formatted_total;
            if ($item->product) {
                $item->product->featured_image_url = $item->product->featured_image_url;
            }
            return $item;
        });

        // Load gift cards purchased with this order (via issue transactions)
        $giftCards = GiftCard::whereHas('transactions', function ($query) use ($order) {
            $query->where('order_id', $order->id)->where('type', 'issue');
        })->get()->map(function ($giftCard) {
            return [
                'id' => $giftCard->id,
                'code' => $giftCard->code,
                'name' => $giftCard->name,
                'original_amount' => $giftCard->original_amount,
                'formatted_amount' => $giftCard->formatted_original_amount,
                'is_gift' => $giftCard->is_gift,
                'recipient_email' => $giftCard->recipient_email,
                'status' => $giftCard->status,
            ];
        });

        return Inertia::render('user/orders/show', [
            'order' => $order,
            'giftCards' => $giftCards,
        ]);
    }
}

