<?php

use App\Models\Order;
use App\Models\User;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;

test('order generates unique order number on creation', function () {
    $user = User::factory()->create();

    $order = Order::factory()->create([
        'user_id' => $user->id,
        'order_number' => null,
    ]);

    expect($order->order_number)->not->toBeNull();
    expect($order->order_number)->toStartWith('ORD-');
});

test('order calculates prices correctly', function () {
    $order = Order::factory()->create([
        'subtotal' => 100000, // 1000.00
        'shipping_cost' => 5000, // 50.00
        'total' => 105000, // 1050.00
    ]);

    expect($order->subtotal_in_taka)->toBe(1000.0);
    expect($order->shipping_cost_in_taka)->toBe(50.0);
    expect($order->total_in_taka)->toBe(1050.0);
});

test('order formatted prices return correct format', function () {
    $order = Order::factory()->create([
        'subtotal' => 100000,
        'shipping_cost' => 5000,
        'total' => 105000,
    ]);

    expect($order->formatted_subtotal)->toBeString();
    expect($order->formatted_shipping_cost)->toBeString();
    expect($order->formatted_total)->toBeString();
});

test('order belongs to user', function () {
    $user = User::factory()->create();
    $order = Order::factory()->create(['user_id' => $user->id]);

    expect($order->user->id)->toBe($user->id);
});

test('order status is enum', function () {
    $order = Order::factory()->create([
        'status' => OrderStatus::PENDING,
    ]);

    expect($order->status)->toBeInstanceOf(OrderStatus::class);
    expect($order->status)->toBe(OrderStatus::PENDING);
});

test('order payment status is enum', function () {
    $order = Order::factory()->create([
        'payment_status' => PaymentStatus::PENDING,
    ]);

    expect($order->payment_status)->toBeInstanceOf(PaymentStatus::class);
    expect($order->payment_status)->toBe(PaymentStatus::PENDING);
});

