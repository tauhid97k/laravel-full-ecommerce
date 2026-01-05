<?php

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;

test('user can view their orders', function () {
    $user = User::factory()->create();
    Order::factory()->count(3)->create(['user_id' => $user->id]);

    $response = $this->actingAs($user)->get('/user/orders');

    $response->assertSuccessful();
});

test('user can view specific order', function () {
    $user = User::factory()->create();
    $order = Order::factory()->create(['user_id' => $user->id]);

    $response = $this->actingAs($user)->get("/user/orders/{$order->id}");

    $response->assertSuccessful();
});

test('user cannot view another users order', function () {
    $user1 = User::factory()->create();
    $user2 = User::factory()->create();
    $order = Order::factory()->create(['user_id' => $user2->id]);

    $response = $this->actingAs($user1)->get("/user/orders/{$order->id}");

    $response->assertForbidden();
});

test('order number is generated automatically', function () {
    $user = User::factory()->create();
    $order = Order::factory()->create([
        'user_id' => $user->id,
        'order_number' => null,
    ]);

    expect($order->order_number)->not->toBeNull();
    expect($order->order_number)->toStartWith('ORD-');
});

