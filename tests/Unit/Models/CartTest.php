<?php

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\Event;
use App\Models\User;

test('cart can be created for user', function () {
    $user = User::factory()->create();

    $cart = Cart::getOrCreate($user->id);

    expect($cart->user_id)->toBe($user->id);
    expect($cart->exists)->toBeTrue();
});

test('cart can be created for session', function () {
    $sessionId = 'test-session-123';

    $cart = Cart::getOrCreate(null, $sessionId);

    expect($cart->session_id)->toBe($sessionId);
    expect($cart->exists)->toBeTrue();
});

test('cart throws exception when neither user nor session provided', function () {
    expect(fn() => Cart::getOrCreate())
        ->toThrow(InvalidArgumentException::class);
});

test('cart calculates total items correctly', function () {
    $cart = Cart::factory()->create();
    $product = Product::factory()->create(['price' => 10000]);

    CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 2,
        'unit_price' => $product->price,
    ]);

    CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 3,
        'unit_price' => $product->price,
    ]);

    expect($cart->total_items)->toBe(5);
});

test('cart calculates subtotal correctly', function () {
    $cart = Cart::factory()->create();
    $product = Product::factory()->create(['price' => 10000]);

    CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 2,
        'unit_price' => $product->price,
    ]);

    expect($cart->subtotal)->toBe(20000); // 200.00 in paisa
    expect($cart->subtotal_in_taka)->toBe(200.0);
});

test('cart merge from guest cart combines items correctly', function () {
    $user = User::factory()->create();
    $product = Product::factory()->create(['price' => 10000]);

    $userCart = Cart::getOrCreate($user->id);
    $guestCart = Cart::factory()->create(['session_id' => 'guest-123']);

    // Add item to guest cart
    CartItem::factory()->create([
        'cart_id' => $guestCart->id,
        'product_id' => $product->id,
        'quantity' => 2,
        'unit_price' => $product->price,
    ]);

    // Add same product to user cart
    CartItem::factory()->create([
        'cart_id' => $userCart->id,
        'product_id' => $product->id,
        'quantity' => 1,
        'unit_price' => $product->price,
    ]);

    $userCart->mergeFrom($guestCart);

    expect($userCart->items()->where('product_id', $product->id)->first()->quantity)->toBe(3);
    expect(Cart::find($guestCart->id))->toBeNull(); // Guest cart should be deleted
});

test('cart merge from guest cart adds new items', function () {
    $user = User::factory()->create();
    $product1 = Product::factory()->create(['price' => 10000]);
    $product2 = Product::factory()->create(['price' => 20000]);

    $userCart = Cart::getOrCreate($user->id);
    $guestCart = Cart::factory()->create(['session_id' => 'guest-123']);

    // Add different product to guest cart
    CartItem::factory()->create([
        'cart_id' => $guestCart->id,
        'product_id' => $product2->id,
        'quantity' => 1,
        'unit_price' => $product2->price,
    ]);

    $userCart->mergeFrom($guestCart);

    expect($userCart->items)->toHaveCount(1);
    expect($userCart->items->first()->product_id)->toBe($product2->id);
});

test('cart merge from guest cart handles events correctly', function () {
    $user = User::factory()->create();
    $event = Event::factory()->create(['price_per_ticket' => 5000]);

    $userCart = Cart::getOrCreate($user->id);
    $guestCart = Cart::factory()->create(['session_id' => 'guest-123']);

    CartItem::factory()->create([
        'cart_id' => $guestCart->id,
        'event_id' => $event->id,
        'quantity' => 2,
        'unit_price' => $event->price_per_ticket,
    ]);

    $userCart->mergeFrom($guestCart);

    expect($userCart->items()->where('event_id', $event->id)->exists())->toBeTrue();
});

test('cart is empty check works correctly', function () {
    $cart = Cart::factory()->create();

    expect($cart->isEmpty())->toBeTrue();

    $product = Product::factory()->create();
    CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 1,
        'unit_price' => $product->price,
    ]);

    expect($cart->fresh()->isEmpty())->toBeFalse();
});

test('cart clear removes all items', function () {
    $cart = Cart::factory()->create();
    $product = Product::factory()->create();

    CartItem::factory()->count(3)->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 1,
        'unit_price' => $product->price,
    ]);

    $cart->clear();

    expect($cart->items()->count())->toBe(0);
});

