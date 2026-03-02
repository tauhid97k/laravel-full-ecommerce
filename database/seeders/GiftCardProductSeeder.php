<?php

namespace Database\Seeders;

use App\Models\GiftCardProduct;
use Illuminate\Database\Seeder;

class GiftCardProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $products = [
            [
                'name' => 'KShs 500 Gift Card',
                'slug' => 'kshs-500-gift-card',
                'description' => 'Perfect for a small treat. Great for trying out our selection of wines.',
                'amount' => 50000, // 500 KShs in cents
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 1,
            ],
            [
                'name' => 'KShs 1,000 Gift Card',
                'slug' => 'kshs-1000-gift-card',
                'description' => 'A generous gift for wine enthusiasts. Enough for a nice bottle or two.',
                'amount' => 100000, // 1,000 KShs in cents
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 2,
            ],
            [
                'name' => 'KShs 2,500 Gift Card',
                'slug' => 'kshs-2500-gift-card',
                'description' => 'Our most popular gift card. Perfect for birthdays and celebrations.',
                'amount' => 250000, // 2,500 KShs in cents
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 3,
            ],
            [
                'name' => 'KShs 5,000 Gift Card',
                'slug' => 'kshs-5000-gift-card',
                'description' => 'A premium gift for the wine connoisseur. Ideal for special occasions.',
                'amount' => 500000, // 5,000 KShs in cents
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 4,
            ],
            [
                'name' => 'KShs 10,000 Gift Card',
                'slug' => 'kshs-10000-gift-card',
                'description' => 'The ultimate wine shopping experience. Perfect for corporate gifts.',
                'amount' => 1000000, // 10,000 KShs in cents
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 5,
            ],
        ];

        foreach ($products as $product) {
            GiftCardProduct::create($product);
        }

        $this->command->info('Created ' . count($products) . ' gift card products.');
    }
}
