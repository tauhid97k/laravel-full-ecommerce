<?php

use App\Models\Event;

test('event generates slug automatically on creation', function () {
    $event = Event::factory()->create([
        'title' => 'Wine Tasting Event',
        'slug' => null,
    ]);

    expect($event->slug)->toBe('wine-tasting-event');
});

test('event calculates price in ksh correctly', function () {
    $event = Event::factory()->create([
        'price_per_ticket' => 5000, // 50.00 in cents
    ]);

    expect($event->price_per_ticket_in_ksh)->toBe(50.0);
});

test('event formatted price returns correct format', function () {
    $event = Event::factory()->create([
        'price_per_ticket' => 5000,
    ]);

    expect($event->formatted_price_per_ticket)->toBeString();
    expect($event->formatted_price_per_ticket)->toContain('KShs');
    expect($event->formatted_price_per_ticket)->toContain('50.00');
});

test('event is available for booking when published and future date', function () {
    $event = Event::factory()->create([
        'status' => 'published',
        'event_date' => now()->addDays(7)->toDateString(),
        'max_capacity' => 100,
        'available_tickets' => 50,
    ]);

    expect($event->isAvailableForBooking())->toBeTrue();
});

test('event is not available when status is not published', function () {
    $event = Event::factory()->create([
        'status' => 'draft',
        'event_date' => now()->addDays(7)->toDateString(),
    ]);

    expect($event->isAvailableForBooking())->toBeFalse();
});

test('event is not available when date is in past', function () {
    $event = Event::factory()->create([
        'status' => 'published',
        'event_date' => now()->subDays(1)->toDateString(),
    ]);

    expect($event->isAvailableForBooking())->toBeFalse();
});

test('event is not available when no tickets available', function () {
    $event = Event::factory()->create([
        'status' => 'published',
        'event_date' => now()->addDays(7)->toDateString(),
        'max_capacity' => 100,
        'available_tickets' => 0,
    ]);

    expect($event->isAvailableForBooking())->toBeFalse();
});

