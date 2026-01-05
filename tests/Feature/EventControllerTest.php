<?php

use App\Models\Event;
use App\Models\User;

test('public can view published events', function () {
    $event = Event::factory()->published()->create();

    $response = $this->get("/events/{$event->slug}");

    $response->assertSuccessful();
});

test('public can view events listing', function () {
    Event::factory()->count(5)->published()->create();

    $response = $this->get('/events');

    $response->assertSuccessful();
});

test('admin can create event', function () {
    $user = User::factory()->create();
    // Assuming admin role exists, you may need to assign it
    // $user->assignRole('admin');

    $response = $this->actingAs($user)->post('/dashboard/events', [
        'title' => 'Wine Tasting Event',
        'description' => 'A great event',
        'event_date' => now()->addDays(7)->format('Y-m-d'),
        'start_time' => '18:00',
        'end_time' => '22:00',
        'location' => 'Nairobi',
        'venue' => 'Event Hall',
        'price_per_ticket' => 5000.00,
        'max_capacity' => 100,
        'status' => 'published',
    ]);

    $response->assertRedirect();
    
    $this->assertDatabaseHas('events', [
        'title' => 'Wine Tasting Event',
    ]);
});

test('event availability check works', function () {
    $availableEvent = Event::factory()->published()->create([
        'event_date' => now()->addDays(7),
        'available_tickets' => 10,
    ]);

    $unavailableEvent = Event::factory()->create([
        'status' => 'draft',
        'event_date' => now()->addDays(7),
    ]);

    expect($availableEvent->isAvailableForBooking())->toBeTrue();
    expect($unavailableEvent->isAvailableForBooking())->toBeFalse();
});

