<?php

use App\Models\CartItem;
use App\Models\Cart;
use App\Models\Product;
use App\Models\Event;

test('cart item calculates total correctly', function () {
    $cart = Cart::factory()->create();
    $product = Product::factory()->create(['price' => 10000]);

    $item = CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 3,
        'unit_price' => 10000, // Explicitly set unit price
    ]);

    expect($item->total)->toBe(30000); // 300.00 in paisa
    expect($item->total_in_taka)->toBe(300.0);
});

test('cart item is product check works correctly', function () {
    $cart = Cart::factory()->create();
    $product = Product::factory()->create();

    $productItem = CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'event_id' => null,
    ]);

    expect($productItem->isProduct())->toBeTrue();
    expect($productItem->isEvent())->toBeFalse();
});

test('cart item is event check works correctly', function () {
    $cart = Cart::factory()->create();
    $event = Event::factory()->create();

    $eventItem = CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => null,
        'event_id' => $event->id,
    ]);

    expect($eventItem->isEvent())->toBeTrue();
    expect($eventItem->isProduct())->toBeFalse();
});

test('cart item update quantity works correctly', function () {
    $cart = Cart::factory()->create();
    $product = Product::factory()->create();

    $item = CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 2,
        'unit_price' => $product->price,
    ]);

    $item->updateQuantity(5);

    expect($item->fresh()->quantity)->toBe(5);
});

test('cart item update quantity to zero deletes item', function () {
    $cart = Cart::factory()->create();
    $product = Product::factory()->create();

    $item = CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 2,
        'unit_price' => $product->price,
    ]);

    $item->updateQuantity(0);

    expect(CartItem::find($item->id))->toBeNull();
});

test('cart item increment quantity works correctly', function () {
    $cart = Cart::factory()->create();
    $product = Product::factory()->create();

    $item = CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 2,
        'unit_price' => $product->price,
    ]);

    $item->incrementQuantity(3);

    expect($item->fresh()->quantity)->toBe(5);
});

test('cart item decrement quantity works correctly', function () {
    $cart = Cart::factory()->create();
    $product = Product::factory()->create();

    $item = CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 5,
        'unit_price' => $product->price,
    ]);

    $item->decrementQuantity(2);

    expect($item->fresh()->quantity)->toBe(3);
});

test('cart item decrement quantity to zero deletes item', function () {
    $cart = Cart::factory()->create();
    $product = Product::factory()->create();

    $item = CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 2,
        'unit_price' => $product->price,
    ]);

    $item->decrementQuantity(2);

    expect(CartItem::find($item->id))->toBeNull();
});

test('cart item formatted price returns correct format', function () {
    $cart = Cart::factory()->create();
    $product = Product::factory()->create(['price' => 10000]);

    $item = CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 1,
        'unit_price' => $product->price,
    ]);

    expect($item->formatted_unit_price)->toBeString();
    expect($item->formatted_total)->toBeString();
});

