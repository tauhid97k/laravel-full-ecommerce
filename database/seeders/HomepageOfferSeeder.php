<?php

namespace Database\Seeders;

use App\Models\HomepageOffer;
use Illuminate\Database\Seeder;

class HomepageOfferSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        HomepageOffer::truncate();

        $offers = [
            [
                'icon' => 'Gift',
                'offer_type' => 'promo',
                'main_text' => 'Buy 1 Get 2nd',
                'promo_text' => '50% Off',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'icon' => 'Truck',
                'offer_type' => 'delivery',
                'min_order_amount' => 5000,
                'main_text' => 'Free Delivery',
                'promo_text' => 'Orders 5000+',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'icon' => 'Wine',
                'offer_type' => 'promo',
                'main_text' => 'Unwind With Wine',
                'promo_text' => 'Fridays Ksh 550/Glass',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'icon' => 'Percent',
                'offer_type' => 'discount',
                'discount_percent' => 5,
                'order_number' => 1,
                'main_text' => 'Get 5% OFF',
                'promo_text' => 'Your First Order',
                'sort_order' => 4,
                'is_active' => true,
            ],
        ];

        foreach ($offers as $offer) {
            HomepageOffer::create($offer);
        }
    }
}
