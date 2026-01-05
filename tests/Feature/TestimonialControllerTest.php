<?php

use App\Models\Testimonial;
use App\Models\User;

test('public can view approved testimonials', function () {
    Testimonial::factory()->count(3)->create(['is_approved' => true]);
    Testimonial::factory()->count(2)->create(['is_approved' => false]);

    $response = $this->getJson('/api/testimonials');

    $response->assertSuccessful();
    $response->assertJsonCount(3);
});

test('admin can create testimonial', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post('/dashboard/testimonials', [
        'name' => 'John Doe',
        'text' => 'Great wine selection!',
        'rating' => 5,
        'is_approved' => true,
    ]);

    $response->assertRedirect();
    
    $this->assertDatabaseHas('testimonials', [
        'name' => 'John Doe',
        'rating' => 5,
    ]);
});

test('admin can update testimonial', function () {
    $user = User::factory()->create();
    $testimonial = Testimonial::factory()->create();

    $response = $this->actingAs($user)->put("/dashboard/testimonials/{$testimonial->id}", [
        'name' => 'Updated Name',
        'text' => $testimonial->text,
        'rating' => 4,
        'is_approved' => true,
    ]);

    $response->assertRedirect();
    
    $this->assertDatabaseHas('testimonials', [
        'id' => $testimonial->id,
        'name' => 'Updated Name',
        'rating' => 4,
    ]);
});

test('admin can delete testimonial', function () {
    $user = User::factory()->create();
    $testimonial = Testimonial::factory()->create();

    $response = $this->actingAs($user)->delete("/dashboard/testimonials/{$testimonial->id}");

    $response->assertRedirect();
    $this->assertSoftDeleted('testimonials', ['id' => $testimonial->id]);
});

