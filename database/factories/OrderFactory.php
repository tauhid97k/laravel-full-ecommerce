<?php

namespace Database\Factories;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class OrderFactory extends Factory
{
    protected $model = Order::class;

    public function definition(): array
    {
        $subtotal = fake()->numberBetween(100000, 1000000);
        $shippingCost = fake()->numberBetween(5000, 50000);
        
        return [
            'order_number' => Order::generateOrderNumber(),
            'user_id' => User::factory(),
            'seller_id' => User::factory(),
            'subtotal' => $subtotal,
            'shipping_cost' => $shippingCost,
            'total' => $subtotal + $shippingCost,
            'status' => fake()->randomElement(OrderStatus::cases()),
            'payment_status' => fake()->randomElement(PaymentStatus::cases()),
            'payment_method' => fake()->randomElement(['cash', 'card', 'mobile_money']),
            'shipping_name' => fake()->name(),
            'shipping_phone' => fake()->phoneNumber(),
            'shipping_email' => fake()->email(),
            'shipping_address' => fake()->address(),
            'shipping_city' => fake()->city(),
            'shipping_area' => fake()->word(),
            'shipping_postal_code' => fake()->postcode(),
        ];
    }
}

