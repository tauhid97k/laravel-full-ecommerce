<?php

namespace Database\Seeders;

use App\Models\ShippingZone;
use Illuminate\Database\Seeder;

class ShippingZoneSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $zones = [
            // Nairobi - Capital city, usually lower shipping
            [
                'name' => 'Nairobi',
                'country' => 'Kenya',
                'cities' => ['Nairobi'],
                'areas' => [
                    'Westlands', 'Karen', 'Lavington', 'Kilimani', 'Parklands',
                    'Runda', 'Kileleshwa', 'Loresho', 'Muthaiga', 'Gigiri',
                    'Upper Hill', 'CBD', 'Eastleigh', 'South B', 'South C',
                    'Embakasi', 'Kasarani', 'Ruaraka', 'Dagoretti', 'Langata'
                ],
                'charge' => 30000, // KShs 300 in cents
                'free_shipping_threshold' => 600000, // KShs 6,000 in cents
                'is_active' => true,
                'sort_order' => 1,
                'description' => 'Nairobi metropolitan area - Standard delivery within 1-2 business days',
            ],

            // Mombasa - Coastal city
            [
                'name' => 'Mombasa',
                'country' => 'Kenya',
                'cities' => ['Mombasa'],
                'areas' => [
                    'Nyali', 'Bamburi', 'Shanzu', 'Kisauni', 'Likoni',
                    'Mombasa Island', 'Changamwe', 'Mikindani', 'Mtwapa'
                ],
                'charge' => 50000, // KShs 500 in cents
                'free_shipping_threshold' => 800000, // KShs 8,000 in cents
                'is_active' => true,
                'sort_order' => 2,
                'description' => 'Mombasa and surrounding coastal areas - Delivery within 2-3 business days',
            ],

            // Kisumu - Western Kenya
            [
                'name' => 'Kisumu',
                'country' => 'Kenya',
                'cities' => ['Kisumu'],
                'areas' => [
                    'Milimani', 'Nyalenda', 'Manyatta', 'Kondele', 'Kajulu'
                ],
                'charge' => 45000, // KShs 450 in cents
                'free_shipping_threshold' => 700000, // KShs 7,000 in cents
                'is_active' => true,
                'sort_order' => 3,
                'description' => 'Kisumu and Lake Victoria region - Delivery within 2-3 business days',
            ],

            // Nakuru - Rift Valley
            [
                'name' => 'Nakuru',
                'country' => 'Kenya',
                'cities' => ['Nakuru'],
                'areas' => [
                    'Milimani', 'Section 58', 'Lanet', 'Mwariki', 'Kiamunyi'
                ],
                'charge' => 40000, // KShs 400 in cents
                'free_shipping_threshold' => 650000, // KShs 6,500 in cents
                'is_active' => true,
                'sort_order' => 4,
                'description' => 'Nakuru and Rift Valley region - Delivery within 2-3 business days',
            ],

            // Eldoret - Rift Valley
            [
                'name' => 'Eldoret',
                'country' => 'Kenya',
                'cities' => ['Eldoret'],
                'areas' => [
                    'Milimani', 'Kapsoya', 'Huruma', 'Langas', 'Kipkaren'
                ],
                'charge' => 45000, // KShs 450 in cents
                'free_shipping_threshold' => 700000, // KShs 7,000 in cents
                'is_active' => true,
                'sort_order' => 5,
                'description' => 'Eldoret and Uasin Gishu region - Delivery within 2-3 business days',
            ],

            // Thika - Central Kenya
            [
                'name' => 'Thika',
                'country' => 'Kenya',
                'cities' => ['Thika'],
                'areas' => [
                    'Makongeni', 'Section 2', 'Gatuanyaga', 'Gachororo'
                ],
                'charge' => 35000, // KShs 350 in cents
                'free_shipping_threshold' => 600000, // KShs 6,000 in cents
                'is_active' => true,
                'sort_order' => 6,
                'description' => 'Thika and surrounding areas - Delivery within 1-2 business days',
            ],

            // Nyeri - Central Kenya
            [
                'name' => 'Nyeri',
                'country' => 'Kenya',
                'cities' => ['Nyeri'],
                'areas' => null,
                'charge' => 45000, // KShs 450 in cents
                'free_shipping_threshold' => 700000, // KShs 7,000 in cents
                'is_active' => true,
                'sort_order' => 7,
                'description' => 'Nyeri and Central Highlands - Delivery within 2-3 business days',
            ],

            // Meru - Eastern Kenya
            [
                'name' => 'Meru',
                'country' => 'Kenya',
                'cities' => ['Meru'],
                'areas' => null,
                'charge' => 50000, // KShs 500 in cents
                'free_shipping_threshold' => 750000, // KShs 7,500 in cents
                'is_active' => true,
                'sort_order' => 8,
                'description' => 'Meru and Eastern region - Delivery within 3-4 business days',
            ],

            // Kakamega - Western Kenya
            [
                'name' => 'Kakamega',
                'country' => 'Kenya',
                'cities' => ['Kakamega'],
                'areas' => null,
                'charge' => 50000, // KShs 500 in cents
                'free_shipping_threshold' => 750000, // KShs 7,500 in cents
                'is_active' => true,
                'sort_order' => 9,
                'description' => 'Kakamega and Western region - Delivery within 3-4 business days',
            ],

            // Other Major Towns - Combined zone
            [
                'name' => 'Other Major Towns',
                'country' => 'Kenya',
                'cities' => [
                    'Machakos', 'Embu', 'Kitale', 'Malindi', 'Lamu',
                    'Garissa', 'Wajir', 'Mandera', 'Isiolo', 'Marsabit',
                    'Lodwar', 'Kapenguria', 'Bungoma', 'Busia', 'Homa Bay',
                    'Migori', 'Kisii', 'Kericho', 'Bomet', 'Narok'
                ],
                'areas' => null,
                'charge' => 60000, // KShs 600 in cents
                'free_shipping_threshold' => 800000, // KShs 8,000 in cents
                'is_active' => true,
                'sort_order' => 10,
                'description' => 'Other major towns across Kenya - Delivery within 3-5 business days',
            ],

            // Countrywide - Fallback for all other locations
            [
                'name' => 'Countrywide',
                'country' => 'Kenya',
                'cities' => null, // Covers all cities not in other zones
                'areas' => null,
                'charge' => 80000, // KShs 800 in cents
                'free_shipping_threshold' => 1000000, // KShs 10,000 in cents
                'is_active' => true,
                'sort_order' => 99,
                'description' => 'All other locations in Kenya - Delivery within 5-7 business days',
            ],
        ];

        foreach ($zones as $zone) {
            ShippingZone::create($zone);
        }

        $this->command->info('Shipping zones seeded successfully!');
    }
}
