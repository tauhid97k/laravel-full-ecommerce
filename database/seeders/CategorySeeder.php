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
            // Main menu categories - these match the navigation menu items
            [
                'name' => 'Wines',
                'slug' => 'wines',
                'description' => 'Explore our premium collection of wines from around the world',
                'is_active' => true,
                'is_featured' => true,
            ],
            [
                'name' => 'Spirits & Beers',
                'slug' => 'spirits-beers',
                'description' => 'Discover our selection of premium spirits and craft beers',
                'is_active' => true,
                'is_featured' => true,
            ],
            [
                'name' => 'Mixers',
                'slug' => 'mixers',
                'description' => 'Complete your cocktails with our premium mixers',
                'is_active' => true,
                'is_featured' => true,
            ],
            [
                'name' => 'Tastings',
                'slug' => 'tastings',
                'description' => 'Experience our curated wine tasting selections',
                'is_active' => true,
                'is_featured' => true,
            ],
            [
                'name' => 'Exclusive Offers',
                'slug' => 'exclusive-offers',
                'description' => 'Don\'t miss our exclusive deals and limited-time offers',
                'is_active' => true,
                'is_featured' => true,
            ],
            // Wine type subcategories
            [
                'name' => 'Red Wine',
                'slug' => 'red-wine',
                'description' => 'Premium red wines from California and Washington',
                'is_active' => true,
            ],
            [
                'name' => 'White Wine',
                'slug' => 'white-wine',
                'description' => 'Elegant white wines for every occasion',
                'is_active' => true,
            ],
            [
                'name' => 'Rosé',
                'slug' => 'rose',
                'description' => 'Delightful rosé wines with perfect balance',
                'is_active' => true,
            ],
            [
                'name' => 'Sparkling',
                'slug' => 'sparkling',
                'description' => 'Celebration-worthy sparkling wines and champagnes',
                'is_active' => true,
            ],
            [
                'name' => 'Sweet Wine',
                'slug' => 'sweet-wine',
                'description' => 'Dessert wines and sweet selections',
                'is_active' => true,
            ],
            // Region categories
            [
                'name' => 'California',
                'slug' => 'california',
                'description' => 'Wines from the renowned California wine regions',
                'is_active' => true,
            ],
            [
                'name' => 'Washington',
                'slug' => 'washington',
                'description' => 'Premium wines from Washington state',
                'is_active' => true,
            ],
            // Individual product type categories
            [
                'name' => 'Spirits',
                'slug' => 'spirits',
                'description' => 'Premium spirits and liquors',
                'is_active' => true,
            ],
            [
                'name' => 'Beers',
                'slug' => 'beers',
                'description' => 'Craft beers and premium selections',
                'is_active' => true,
            ],
        ];

        foreach ($categories as $categoryData) {
            // Use provided slug or generate from name
            $slug = $categoryData['slug'] ?? Str::slug($categoryData['name']);
            
            Category::create([
                'name' => $categoryData['name'],
                'slug' => $slug,
                'description' => $categoryData['description'] ?? null,
                'is_active' => $categoryData['is_active'] ?? true,
                'is_featured' => $categoryData['is_featured'] ?? false,
            ]);
        }

        $this->command->info('Created ' . count($categories) . ' wine categories.');
    }
}
