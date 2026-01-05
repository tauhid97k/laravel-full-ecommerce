<?php

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\Event;
use App\Models\User;

test('authenticated user can view cart', function () {
    $user = User::factory()->create();
    $cart = Cart::getOrCreate($user->id);
    $product = Product::factory()->published()->inStock()->create();
    
    CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 2,
        'unit_price' => $product->price,
    ]);

    $response = $this->actingAs($user)->get('/cart');

    $response->assertSuccessful();
});

test('guest can view cart with session', function () {
    $cart = Cart::factory()->forSession('test-session')->create();
    $product = Product::factory()->published()->inStock()->create();
    
    CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 1,
        'unit_price' => $product->price,
    ]);

    $response = $this->withSession(['cart_session_id' => 'test-session'])->get('/cart');

    $response->assertSuccessful();
});

test('user can add product to cart', function () {
    $user = User::factory()->create();
    $product = Product::factory()->published()->inStock()->create(['stock_count' => 10]);

    $response = $this->actingAs($user)->postJson('/cart', [
        'product_id' => $product->id,
        'quantity' => 2,
    ]);

    $response->assertSuccessful()
        ->assertJson(['success' => true]);

    $cart = Cart::where('user_id', $user->id)->first();
    expect($cart)->not->toBeNull();
    expect($cart->items)->toHaveCount(1);
    expect($cart->items->first()->quantity)->toBe(2);
});

test('user can add event to cart', function () {
    $user = User::factory()->create();
    $event = Event::factory()->published()->create(['available_tickets' => 10]);

    $response = $this->actingAs($user)->postJson('/cart/event', [
        'event_id' => $event->id,
        'quantity' => 2,
    ]);

    $response->assertSuccessful()
        ->assertJson(['success' => true]);

    $cart = Cart::where('user_id', $user->id)->first();
    expect($cart)->not->toBeNull();
    expect($cart->items()->where('event_id', $event->id)->exists())->toBeTrue();
});

test('cannot add out of stock product to cart', function () {
    $user = User::factory()->create();
    $product = Product::factory()->published()->outOfStock()->create();

    $response = $this->actingAs($user)->postJson('/cart', [
        'product_id' => $product->id,
        'quantity' => 1,
    ]);

    $response->assertStatus(422)
        ->assertJsonValidationErrors(['product_id']);
});

test('cannot add more quantity than available stock', function () {
    $user = User::factory()->create();
    $product = Product::factory()->published()->create(['stock_count' => 5]);

    $response = $this->actingAs($user)->postJson('/cart', [
        'product_id' => $product->id,
        'quantity' => 10,
    ]);

    $response->assertStatus(422)
        ->assertJsonValidationErrors(['quantity']);
});

test('user can update cart item quantity', function () {
    $user = User::factory()->create();
    $cart = Cart::getOrCreate($user->id);
    $product = Product::factory()->published()->inStock()->create(['stock_count' => 10]);
    
    $item = CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 2,
        'unit_price' => $product->price,
    ]);

    $response = $this->actingAs($user)->putJson("/cart/{$item->id}", [
        'quantity' => 5,
    ]);

    $response->assertSuccessful();
    expect($item->fresh()->quantity)->toBe(5);
});

test('user can remove item from cart', function () {
    $user = User::factory()->create();
    $cart = Cart::getOrCreate($user->id);
    $product = Product::factory()->published()->inStock()->create();
    
    $item = CartItem::factory()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 1,
        'unit_price' => $product->price,
    ]);

    $response = $this->actingAs($user)->deleteJson("/cart/{$item->id}");

    $response->assertSuccessful();
    expect(CartItem::find($item->id))->toBeNull();
});

test('user can get cart count', function () {
    $user = User::factory()->create();
    $cart = Cart::getOrCreate($user->id);
    $product = Product::factory()->published()->inStock()->create();
    
    CartItem::factory()->count(3)->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'quantity' => 1,
        'unit_price' => $product->price,
    ]);

    $response = $this->actingAs($user)->getJson('/cart/count');

    $response->assertSuccessful()
        ->assertJson(['count' => 3]);
});

