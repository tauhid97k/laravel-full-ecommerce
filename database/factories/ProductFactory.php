<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'name' => fake()->words(3, true) . ' Wine',
            'slug' => fn(array $attributes) => Str::slug($attributes['name']),
            'description' => fake()->paragraph(5),
            'price' => fake()->numberBetween(50000, 500000), // 500.00 to 5000.00 in paisa
            'discount_type' => fake()->randomElement([null, 'percentage', 'flat']),
            'discount_value' => fn(array $attributes) => $attributes['discount_type'] 
                ? ($attributes['discount_type'] === 'percentage' 
                    ? fake()->numberBetween(5, 30) 
                    : fake()->numberBetween(1000, 10000))
                : null,
            'stock_count' => fake()->numberBetween(0, 100),
            'stock_alert_threshold' => 5,
            'sku' => 'SKU-' . strtoupper(Str::random(8)),
            'status' => fake()->randomElement(['draft', 'published', 'archived']),
            'moderation_status' => fake()->randomElement(['auto', 'pending', 'approved', 'rejected']),
            'published_at' => fn(array $attributes) => $attributes['status'] === 'published' 
                ? fake()->dateTimeBetween('-1 year', 'now') 
                : null,
            'sales_count' => fake()->numberBetween(0, 1000),
            'views_count' => fake()->numberBetween(0, 5000),
        ];
    }

    public function published(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'published',
            'moderation_status' => 'approved',
            'published_at' => now()->subDay(),
        ]);
    }

    public function draft(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'draft',
        ]);
    }

    public function inStock(): static
    {
        return $this->state(fn (array $attributes) => [
            'stock_count' => fake()->numberBetween(1, 100),
        ]);
    }

    public function outOfStock(): static
    {
        return $this->state(fn (array $attributes) => [
            'stock_count' => 0,
        ]);
    }
}

