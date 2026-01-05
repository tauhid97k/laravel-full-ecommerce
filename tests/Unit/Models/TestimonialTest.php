<?php

use App\Models\Testimonial;

test('testimonial can be created', function () {
    $testimonial = Testimonial::factory()->create([
        'name' => 'John Doe',
        'text' => 'Great wine selection!',
        'rating' => 5,
    ]);

    expect($testimonial->name)->toBe('John Doe');
    expect($testimonial->text)->toBe('Great wine selection!');
    expect($testimonial->rating)->toBe(5);
});

test('testimonial rating is between 1 and 5', function () {
    $testimonial = Testimonial::factory()->create(['rating' => 5]);

    expect($testimonial->rating)->toBeGreaterThanOrEqual(1);
    expect($testimonial->rating)->toBeLessThanOrEqual(5);
});

