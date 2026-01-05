<?php

use App\Models\Category;
use App\Models\Product;

test('category can have products', function () {
    $category = Category::factory()->create();
    $product = Product::factory()->create();

    $category->products()->attach($product);

    expect($category->products)->toHaveCount(1);
    expect($category->products->first()->id)->toBe($product->id);
});

test('category scope active returns only active categories', function () {
    $active = Category::factory()->create(['is_active' => true]);
    $inactive = Category::factory()->create(['is_active' => false]);

    $activeCategories = Category::active()->get();

    expect($activeCategories)->toContain($active);
    expect($activeCategories)->not->toContain($inactive);
});

test('category scope root returns only root categories', function () {
    $root = Category::factory()->create(['parent_id' => null]);
    $child = Category::factory()->create(['parent_id' => $root->id]);

    $rootCategories = Category::root()->get();

    expect($rootCategories)->toContain($root);
    expect($rootCategories)->not->toContain($child);
});

test('category can have parent category', function () {
    $parent = Category::factory()->create();
    $child = Category::factory()->create(['parent_id' => $parent->id]);

    expect($child->parent_id)->toBe($parent->id);
});

test('category display name returns name', function () {
    $category = Category::factory()->create(['name' => 'Test Category']);

    expect($category->display_name)->toBe('Test Category');
});

