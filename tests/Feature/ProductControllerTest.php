<?php

use App\Models\Product;
use App\Models\Category;
use App\Models\User;

test('user can view their products', function () {
    $user = User::factory()->create();
    Product::factory()->count(5)->create(['user_id' => $user->id]);

    $response = $this->actingAs($user)->get('/dashboard/products');

    $response->assertSuccessful();
});

test('user can create product', function () {
    $user = User::factory()->create();
    $category = Category::factory()->create();

    $response = $this->actingAs($user)->post('/dashboard/products', [
        'name' => 'Test Wine Product',
        'description' => 'A great wine',
        'price' => 1999.00,
        'stock_count' => 10,
        'status' => 'draft',
        'categories' => [$category->id],
    ]);

    $response->assertRedirect();
    
    $this->assertDatabaseHas('products', [
        'user_id' => $user->id,
        'name' => 'Test Wine Product',
    ]);
});

test('user can update their product', function () {
    $user = User::factory()->create();
    $product = Product::factory()->create(['user_id' => $user->id, 'name' => 'Old Name']);

    $response = $this->actingAs($user)->put("/dashboard/products/{$product->id}", [
        'name' => 'Updated Name',
        'description' => $product->description,
        'price' => $product->price_in_taka,
        'stock_count' => $product->stock_count,
        'status' => $product->status,
    ]);

    $response->assertRedirect();
    
    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'name' => 'Updated Name',
    ]);
});

test('user cannot update another users product', function () {
    $user1 = User::factory()->create();
    $user2 = User::factory()->create();
    $product = Product::factory()->create(['user_id' => $user2->id]);

    $response = $this->actingAs($user1)->put("/dashboard/products/{$product->id}", [
        'name' => 'Hacked Name',
        'description' => $product->description,
        'price' => $product->price_in_taka,
        'stock_count' => $product->stock_count,
        'status' => $product->status,
    ]);

    $response->assertForbidden();
});

test('public can view published product', function () {
    $product = Product::factory()->published()->create();

    $response = $this->get("/products/{$product->slug}");

    $response->assertSuccessful();
});

test('public cannot view draft product', function () {
    $product = Product::factory()->draft()->create();

    $response = $this->get("/products/{$product->slug}");

    $response->assertNotFound();
});

