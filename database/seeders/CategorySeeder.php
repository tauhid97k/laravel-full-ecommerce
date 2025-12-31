<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Skip if categories already exist
        if (Category::count() > 0) {
            $this->command->info('Categories already exist. Skipping...');
            return;
        }

        $categories = [
            [
                'name' => 'Red Wine',
                'description' => 'Premium red wines from California and Washington',
                'is_active' => true,
            ],
            [
                'name' => 'White Wine',
                'description' => 'Elegant white wines for every occasion',
                'is_active' => true,
            ],
            [
                'name' => 'Rosé',
                'description' => 'Delightful rosé wines with perfect balance',
                'is_active' => true,
            ],
            [
                'name' => 'Sparkling',
                'description' => 'Celebration-worthy sparkling wines and champagnes',
                'is_active' => true,
            ],
            [
                'name' => 'Sweet Wine',
                'description' => 'Dessert wines and sweet selections',
                'is_active' => true,
            ],
            [
                'name' => 'California',
                'description' => 'Wines from the renowned California wine regions',
                'is_active' => true,
            ],
            [
                'name' => 'Washington',
                'description' => 'Premium wines from Washington state',
                'is_active' => true,
            ],
            [
                'name' => 'Spirits',
                'description' => 'Premium spirits and liquors',
                'is_active' => true,
            ],
            [
                'name' => 'Beers',
                'description' => 'Craft beers and premium selections',
                'is_active' => true,
            ],
            [
                'name' => 'Mixers',
                'description' => 'Mixers and cocktail ingredients',
                'is_active' => true,
            ],
        ];

        foreach ($categories as $categoryData) {
            $slug = Str::slug($categoryData['name']);
            
            Category::create([
                'name' => $categoryData['name'],
                'slug' => $slug,
                'description' => $categoryData['description'] ?? null,
                'is_active' => $categoryData['is_active'] ?? true,
            ]);
        }

        $this->command->info('Created ' . count($categories) . ' wine categories.');
    }
}
