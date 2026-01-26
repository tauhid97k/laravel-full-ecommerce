<?php

namespace Database\Seeders;

use App\Models\Event;
use Illuminate\Database\Seeder;
use Illuminate\Http\File;
use Illuminate\Support\Str;

class EventSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $events = [
            [
                'title' => 'Wine & Cheese Pairing Evening',
                'short_description' => 'Join us for an exclusive wine and cheese pairing experience',
                'description' => 'Experience the perfect harmony of fine wines and artisanal cheeses. Our expert sommeliers will guide you through carefully curated pairings that highlight the unique flavors of each selection. This intimate evening is perfect for wine enthusiasts and food lovers alike.',
                'event_date' => now()->addDays(15)->toDateString(),
                'start_time' => '19:00:00',
                'end_time' => '22:00:00',
                'location' => 'Nairobi',
                'venue' => 'Vino Luxe Lounge, Westlands',
                'price_per_ticket' => 450000, // KShs 4,500.00 in cents
                'early_bird_type' => 'quota',
                'early_bird_price' => 350000, // KShs 3,500.00 in cents
                'early_bird_ticket_limit' => 10, // First 10 tickets at early bird price
                'max_capacity' => 30,
                'available_tickets' => 30,
                'status' => 'published',
                'is_featured' => true,
            ],
            [
                'title' => 'California Wine Tasting Masterclass',
                'short_description' => 'Learn about California wines from our expert sommeliers',
                'description' => 'Dive deep into the world of California wines in this comprehensive masterclass. Discover the unique terroir, grape varieties, and winemaking techniques that make California wines exceptional. Includes tastings of premium selections.',
                'event_date' => now()->addDays(22)->toDateString(),
                'start_time' => '18:00:00',
                'end_time' => '21:00:00',
                'location' => 'Nairobi',
                'venue' => 'Vino Luxe Lounge, Westlands',
                'price_per_ticket' => 600000, // KShs 6,000.00 in cents
                'early_bird_type' => 'date',
                'early_bird_price' => 450000, // KShs 4,500.00 in cents
                'early_bird_ends_at' => now()->addDays(14)->toDateString(), // Early bird ends 1 week before event
                'max_capacity' => 25,
                'available_tickets' => 25,
                'status' => 'published',
                'is_featured' => true,
            ],
            [
                'title' => 'Sunset Wine Social',
                'short_description' => 'Relax and unwind with fine wines at sunset',
                'description' => 'Enjoy a relaxed evening of wine tasting as the sun sets. This casual social event is perfect for meeting fellow wine enthusiasts while sampling our curated selection of wines. Light snacks and appetizers included.',
                'event_date' => now()->addDays(30)->toDateString(),
                'start_time' => '17:30:00',
                'end_time' => '20:30:00',
                'location' => 'Nairobi',
                'venue' => 'Vino Luxe Lounge, Westlands',
                'price_per_ticket' => 350000, // KShs 3,500.00 in cents
                'max_capacity' => 40,
                'available_tickets' => 40,
                'status' => 'published',
                'is_featured' => false,
            ],
        ];

        foreach ($events as $index => $eventData) {
            $eventData['slug'] = Str::slug($eventData['title']);

            // Check if event already exists
            $existingEvent = Event::where('slug', $eventData['slug'])->first();
            if (!$existingEvent) {
                $event = Event::create($eventData);

                // Add event image from public/images/events/ using media library
                $imageNumber = str_pad($index + 1, 2, '0', STR_PAD_LEFT);
                $imagePath = public_path("images/events/event-{$imageNumber}.png");

                if (file_exists($imagePath)) {
                    // Copy the file to a temporary location first to avoid moving/deleting the original
                    $tempDir = storage_path('app/temp');
                    if (!is_dir($tempDir)) {
                        mkdir($tempDir, 0755, true);
                    }

                    $tempPath = $tempDir . '/event-' . uniqid() . '.png';
                    copy($imagePath, $tempPath);

                    // Add as featured image
                    $event->addMedia(new File($tempPath))
                        ->toMediaCollection('featured');

                    // Also add to images collection
                    $tempPath2 = $tempDir . '/event-' . uniqid() . '.png';
                    copy($imagePath, $tempPath2);
                    $event->addMedia(new File($tempPath2))
                        ->toMediaCollection('images');
                }
            }
        }
    }
}
