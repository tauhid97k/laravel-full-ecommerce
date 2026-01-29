<?php

namespace Database\Seeders;

use App\Models\Region;
use Illuminate\Database\Seeder;

class RegionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $regions = [
            [
                'name' => 'California',
                'slug' => 'california',
                'description' => 'Wines from California, USA',
                'is_active' => true,
                'sort_order' => 1,
            ],
            [
                'name' => 'Washington',
                'slug' => 'washington',
                'description' => 'Wines from Washington State, USA',
                'is_active' => true,
                'sort_order' => 2,
            ],
            [
                'name' => 'Republic of Georgia',
                'slug' => 'republic-of-georgia',
                'description' => 'Wines from the Republic of Georgia',
                'is_active' => true,
                'sort_order' => 3,
            ],
        ];

        foreach ($regions as $region) {
            Region::updateOrCreate(
                ['slug' => $region['slug']],
                $region
            );
        }
    }
}
