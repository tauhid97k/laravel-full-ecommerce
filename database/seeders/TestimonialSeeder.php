<?php

namespace Database\Seeders;

use App\Models\Testimonial;
use Illuminate\Database\Seeder;

class TestimonialSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $testimonials = [
            [
                'name' => 'Sarah',
                'text' => "I've never experienced such a smooth and personalized service before. The wine lounge ambience, the staff, and the selection — everything felt world-class. Definitely my go-to for fine wines in Kenya.",
                'location' => 'Nairobi, Kenya',
                'avatar' => 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
                'rating' => 5,
                'is_published' => true,
                'sort_order' => 1,
            ],
            [
                'name' => 'David',
                'text' => 'The wines are truly premium and perfectly curated. Delivery was fast, and the packaging looked so elegant — it felt like unboxing a gift. Highly recommended!',
                'location' => 'Nairobi, Kenya',
                'avatar' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
                'rating' => 5,
                'is_published' => true,
                'sort_order' => 2,
            ],
            [
                'name' => 'James',
                'text' => 'Outstanding selection of wines from California. The team helped me find the perfect bottle for a special occasion. The wine lounge experience is unmatched in Nairobi.',
                'location' => 'Nairobi, Kenya',
                'avatar' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
                'rating' => 5,
                'is_published' => true,
                'sort_order' => 3,
            ],
            [
                'name' => 'Mary',
                'text' => 'As a wine enthusiast, I appreciate the quality and variety. The online ordering process is seamless, and the delivery service is prompt. California Wines by Rose has become my trusted wine supplier.',
                'location' => 'Nairobi, Kenya',
                'avatar' => 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
                'rating' => 5,
                'is_published' => true,
                'sort_order' => 4,
            ],
            [
                'name' => 'Michael',
                'text' => 'Exceptional wine collection and outstanding customer service. The staff is knowledgeable and always ready to help you find the perfect wine for any occasion. Highly recommend!',
                'location' => 'Nairobi, Kenya',
                'avatar' => 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
                'rating' => 5,
                'is_published' => true,
                'sort_order' => 5,
            ],
        ];

        foreach ($testimonials as $testimonial) {
            Testimonial::create($testimonial);
        }

        $this->command->info('Created ' . count($testimonials) . ' testimonials.');
    }
}
