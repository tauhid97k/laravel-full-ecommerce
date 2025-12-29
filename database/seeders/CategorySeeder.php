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
                'name' => 'Men',
                'description' => 'Men\'s clothing and accessories',
                'children' => [
                    ['name' => 'Shirts'],
                    ['name' => 'Pants'],
                    ['name' => 'Shoes'],
                ],
            ],
            [
                'name' => 'Women',
                'description' => 'Women\'s clothing and accessories',
                'children' => [
                    ['name' => 'Dresses'],
                    ['name' => 'Tops'],
                    ['name' => 'Jewelry'],
                ],
            ],
            [
                'name' => 'Electronics',
                'description' => 'Electronic devices and gadgets',
                'children' => [
                    ['name' => 'Mobile Phones'],
                    ['name' => 'Laptops'],
                    ['name' => 'Headphones'],
                ],
            ],
            [
                'name' => 'Books',
                'description' => 'Books and publications',
                'children' => [
                    ['name' => 'Novels'],
                    ['name' => 'Educational'],
                    ['name' => 'Non-Fiction'],
                ],
            ],
            [
                'name' => 'Home & Living',
                'description' => 'Home decor and living essentials',
                'children' => [
                    ['name' => 'Furniture'],
                    ['name' => 'Kitchen'],
                    ['name' => 'Bedding'],
                ],
            ],
        ];

        foreach ($categories as $categoryData) {
            $children = $categoryData['children'] ?? [];
            unset($categoryData['children']);

            $slug = Str::slug($categoryData['name']);
            
            $parent = Category::create([
                'name' => $categoryData['name'],
                'slug' => $slug,
                'description' => $categoryData['description'] ?? null,
                'is_active' => true,
            ]);

            foreach ($children as $childData) {
                $childSlug = Str::slug($childData['name']);
                
                Category::create([
                    'name' => $childData['name'],
                    'slug' => $childSlug,
                    'parent_id' => $parent->id,
                    'is_active' => true,
                ]);
            }
        }
    }
}
