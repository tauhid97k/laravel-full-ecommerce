<?php

namespace Database\Factories;

use App\Models\CartItem;
use App\Models\Cart;
use App\Models\Product;
use App\Models\Event;
use Illuminate\Database\Eloquent\Factories\Factory;

class CartItemFactory extends Factory
{
    protected $model = CartItem::class;

    public function definition(): array
    {
        return [
            'cart_id' => Cart::factory(),
            'product_id' => Product::factory(),
            'event_id' => null,
            'quantity' => fake()->numberBetween(1, 5),
            'unit_price' => fake()->numberBetween(10000, 100000), // Will be set correctly in tests
        ];
    }

    public function forEvent(Event $event): static
    {
        return $this->state(fn (array $attributes) => [
            'product_id' => null,
            'event_id' => $event->id,
            'unit_price' => $event->price_per_ticket,
        ]);
    }
}

