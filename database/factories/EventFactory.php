<?php

namespace Database\Factories;

use App\Models\Event;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class EventFactory extends Factory
{
    protected $model = Event::class;

    public function definition(): array
    {
        $title = fake()->words(3, true) . ' Event';
        
        return [
            'title' => $title,
            'slug' => Str::slug($title),
            'description' => fake()->paragraph(5),
            'short_description' => fake()->sentence(),
            'event_date' => fake()->dateTimeBetween('now', '+3 months'),
            'start_time' => fake()->time('H:i'),
            'end_time' => fake()->time('H:i'),
            'location' => fake()->city(),
            'venue' => fake()->company() . ' Hall',
            'price_per_ticket' => fake()->numberBetween(10000, 100000), // 100.00 to 1000.00 in cents
            'max_capacity' => fake()->numberBetween(50, 500),
            'available_tickets' => fn(array $attributes) => fake()->numberBetween(0, $attributes['max_capacity'] ?? 100),
            'status' => fake()->randomElement(['draft', 'published', 'cancelled']),
            'is_featured' => fake()->boolean(20),
            'views_count' => fake()->numberBetween(0, 1000),
            'bookings_count' => 0,
        ];
    }

    public function published(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'published',
            'event_date' => now()->addDays(7),
        ]);
    }

    public function past(): static
    {
        return $this->state(fn (array $attributes) => [
            'event_date' => now()->subDays(1),
        ]);
    }
}

