<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Skip if products already exist
        if (Product::count() > 0) {
            $this->command->info('Products already exist. Skipping...');
            return;
        }

        // Get users to assign products to
        $users = User::all();
        
        if ($users->isEmpty()) {
            $this->command->warn('No users found. Please run RolesPermissionsSeeder first.');
            return;
        }

        $categories = Category::whereNotNull('parent_id')->get();
        
        if ($categories->isEmpty()) {
            $this->command->warn('No categories found. Please run CategorySeeder first.');
            return;
        }

        $products = [
            [
                'name' => 'Premium Cotton Shirt',
                'description' => '<p>High quality premium cotton shirt for men. Comfortable and stylish.</p>',
                'price' => 150000,
                'discount_type' => 'percentage',
                'discount_value' => 10,
                'stock_count' => 50,
                'stock_alert_threshold' => 10,
            ],
            [
                'name' => 'Casual Denim Pants',
                'description' => '<p>Comfortable casual denim pants. Perfect for everyday wear.</p>',
                'price' => 200000,
                'discount_type' => null,
                'discount_value' => null,
                'stock_count' => 30,
                'stock_alert_threshold' => 5,
            ],
            [
                'name' => 'Smartphone Case',
                'description' => '<p>Durable smartphone case with premium finish.</p>',
                'price' => 50000,
                'discount_type' => 'flat',
                'discount_value' => 5000,
                'stock_count' => 100,
                'stock_alert_threshold' => 20,
            ],
            [
                'name' => 'Wireless Earbuds',
                'description' => '<p>High quality wireless earbuds with noise cancellation.</p>',
                'price' => 350000,
                'discount_type' => 'percentage',
                'discount_value' => 15,
                'stock_count' => 25,
                'stock_alert_threshold' => 5,
            ],
            [
                'name' => 'Novel Collection',
                'description' => '<p>Collection of classic novels.</p>',
                'price' => 80000,
                'discount_type' => null,
                'discount_value' => null,
                'stock_count' => 40,
                'stock_alert_threshold' => 10,
            ],
            [
                'name' => 'Silk Dress',
                'description' => '<p>Beautiful silk dress with traditional design.</p>',
                'price' => 500000,
                'discount_type' => 'percentage',
                'discount_value' => 20,
                'stock_count' => 15,
                'stock_alert_threshold' => 3,
            ],
            [
                'name' => 'Stainless Steel Water Bottle',
                'description' => '<p>Eco-friendly stainless steel water bottle.</p>',
                'price' => 45000,
                'discount_type' => null,
                'discount_value' => null,
                'stock_count' => 80,
                'stock_alert_threshold' => 15,
            ],
            [
                'name' => 'Leather Wallet',
                'description' => '<p>Genuine leather wallet with multiple card slots.</p>',
                'price' => 120000,
                'discount_type' => 'flat',
                'discount_value' => 10000,
                'stock_count' => 35,
                'stock_alert_threshold' => 8,
            ],
            [
                'name' => 'Sports Shoes',
                'description' => '<p>Comfortable sports shoes for running and gym.</p>',
                'price' => 280000,
                'discount_type' => 'percentage',
                'discount_value' => 25,
                'stock_count' => 20,
                'stock_alert_threshold' => 5,
            ],
            [
                'name' => 'Bluetooth Speaker',
                'description' => '<p>Portable bluetooth speaker with powerful bass.</p>',
                'price' => 180000,
                'discount_type' => null,
                'discount_value' => null,
                'stock_count' => 45,
                'stock_alert_threshold' => 10,
            ],
        ];

        foreach ($products as $index => $productData) {
            $user = $users->random();
            $category = $categories->random();
            
            $slug = Str::slug($productData['name']);
            $counter = 1;
            $originalSlug = $slug;
            while (Product::where('slug', $slug)->exists()) {
                $slug = $originalSlug . '-' . $counter++;
            }

            $product = Product::create([
                'user_id' => $user->id,
                'name' => $productData['name'],
                'slug' => $slug,
                'description' => $productData['description'],
                'price' => $productData['price'],
                'discount_type' => $productData['discount_type'],
                'discount_value' => $productData['discount_value'],
                'stock_count' => $productData['stock_count'],
                'stock_alert_threshold' => $productData['stock_alert_threshold'],
                'sku' => 'SKU-' . strtoupper(Str::random(8)),
                'status' => 'published',
                'moderation_status' => 'approved',
                'moderated_at' => now(),
                'published_at' => now()->subDays(rand(1, 30)),
                'sales_count' => rand(0, 100),
                'views_count' => rand(50, 500),
            ]);

            // Attach to category
            $product->categories()->attach($category->id);
        }

        $this->command->info('Created ' . count($products) . ' products.');
    }
}
