<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductAttribute;
use App\Models\Region;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Http\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get users to assign products to
        $users = User::all();

        if ($users->isEmpty()) {
            $this->command->warn('No users found. Please run RolesPermissionsSeeder first.');
            return;
        }

        $categories = Category::all();

        if ($categories->isEmpty()) {
            $this->command->warn('No categories found. Please run CategorySeeder first.');
            return;
        }

        $regions = Region::all()->keyBy('slug');

        if ($regions->isEmpty()) {
            $this->command->warn('No regions found. Please run RegionSeeder first.');
            return;
        }

        // Wine products data
        $products = [
            // Red Wines
            [
                'name' => 'Stimson Estate Cellars Cabernet Sauvignon',
                'description' => '<p>Rich and full-bodied Cabernet Sauvignon from California. Features dark fruit flavors with hints of oak and vanilla. Perfect for pairing with red meats and hearty dishes.</p>',
                'price' => 199900, // KShs 1,999.00 in cents
                'discount_type' => 'percentage',
                'discount_value' => 10,
                'stock_count' => 45,
                'stock_alert_threshold' => 10,
                'categories' => ['Red Wine', 'California'],
                'region' => 'california',
            ],
            [
                'name' => 'Canon 13 Pinot Noir',
                'description' => '<p>Elegant Pinot Noir with delicate flavors of cherry and earth. A sophisticated wine that pairs beautifully with poultry and salmon.</p>',
                'price' => 159900, // KShs 1,599.00 in cents
                'discount_type' => 'percentage',
                'discount_value' => 10,
                'stock_count' => 30,
                'stock_alert_threshold' => 8,
                'categories' => ['Red Wine', 'California'],
                'region' => 'california',
            ],
            [
                'name' => 'Chateau Ste Michelle Merlot',
                'description' => '<p>Smooth and velvety Merlot from Washington state. Features plum and blackberry notes with a soft finish.</p>',
                'price' => 189900,
                'discount_type' => 'percentage',
                'discount_value' => 15,
                'stock_count' => 50,
                'stock_alert_threshold' => 12,
                'categories' => ['Red Wine', 'Washington'],
                'region' => 'washington',
            ],
            [
                'name' => 'Napa Valley Reserve Cabernet',
                'description' => '<p>Premium Cabernet Sauvignon from Napa Valley. Bold tannins with flavors of blackcurrant and spice.</p>',
                'price' => 249900,
                'discount_type' => null,
                'discount_value' => null,
                'stock_count' => 25,
                'stock_alert_threshold' => 5,
                'categories' => ['Red Wine', 'California'],
                'region' => 'california',
            ],
            [
                'name' => 'Columbia Valley Syrah',
                'description' => '<p>Full-bodied Syrah with dark fruit and pepper notes. A robust wine perfect for grilled meats.</p>',
                'price' => 179900,
                'discount_type' => 'percentage',
                'discount_value' => 12,
                'stock_count' => 35,
                'stock_alert_threshold' => 8,
                'categories' => ['Red Wine', 'Washington'],
                'region' => 'washington',
            ],

            // White Wines
            [
                'name' => 'Alazani Valley Sweet White Wine',
                'description' => '<p>Delightfully sweet white wine with notes of peach and honey. Perfect for dessert or as an aperitif.</p>',
                'price' => 199900,
                'discount_type' => 'percentage',
                'discount_value' => 10,
                'stock_count' => 40,
                'stock_alert_threshold' => 10,
                'categories' => ['White Wine', 'Sweet Wine', 'California'],
                'region' => 'republic-of-georgia',
            ],
            [
                'name' => 'Chateau Ste Michelle Riesling White Dry Wine',
                'description' => '<p>Crisp and refreshing Riesling with citrus and mineral notes. Excellent with seafood and Asian cuisine.</p>',
                'price' => 199900,
                'discount_type' => 'percentage',
                'discount_value' => 10,
                'stock_count' => 55,
                'stock_alert_threshold' => 12,
                'categories' => ['White Wine', 'Washington'],
                'region' => 'washington',
            ],
            [
                'name' => 'Sonoma Coast Chardonnay',
                'description' => '<p>Buttery Chardonnay with oak influence. Rich and creamy with notes of apple and vanilla.</p>',
                'price' => 219900,
                'discount_type' => 'percentage',
                'discount_value' => 8,
                'stock_count' => 38,
                'stock_alert_threshold' => 10,
                'categories' => ['White Wine', 'California'],
                'region' => 'california',
            ],
            [
                'name' => 'Sauvignon Blanc Reserve',
                'description' => '<p>Bright and zesty Sauvignon Blanc with tropical fruit flavors. Perfect for warm weather and light meals.</p>',
                'price' => 169900,
                'discount_type' => null,
                'discount_value' => null,
                'stock_count' => 42,
                'stock_alert_threshold' => 10,
                'categories' => ['White Wine', 'California'],
                'region' => 'california',
            ],

            // Rosé Wines
            [
                'name' => 'Provence Style Rosé',
                'description' => '<p>Elegant dry rosé with strawberry and floral notes. Light and refreshing, perfect for summer.</p>',
                'price' => 149900,
                'discount_type' => 'percentage',
                'discount_value' => 15,
                'stock_count' => 48,
                'stock_alert_threshold' => 12,
                'categories' => ['Rosé', 'California'],
                'region' => 'california',
            ],
            [
                'name' => 'Pink Moscato',
                'description' => '<p>Sweet and fruity pink Moscato with notes of peach and raspberry. A delightful dessert wine.</p>',
                'price' => 129900,
                'discount_type' => 'percentage',
                'discount_value' => 20,
                'stock_count' => 60,
                'stock_alert_threshold' => 15,
                'categories' => ['Rosé', 'Sweet Wine', 'California'],
                'region' => 'california',
            ],

            // Sparkling Wines
            [
                'name' => 'California Brut Champagne',
                'description' => '<p>Classic dry sparkling wine with fine bubbles. Perfect for celebrations and special occasions.</p>',
                'price' => 299900,
                'discount_type' => 'percentage',
                'discount_value' => 10,
                'stock_count' => 28,
                'stock_alert_threshold' => 5,
                'categories' => ['Sparkling', 'California'],
                'region' => 'california',
            ],
            [
                'name' => 'Prosecco Extra Dry',
                'description' => '<p>Italian-style Prosecco with fresh and fruity character. Light and bubbly, great for brunch.</p>',
                'price' => 179900,
                'discount_type' => null,
                'discount_value' => null,
                'stock_count' => 35,
                'stock_alert_threshold' => 8,
                'categories' => ['Sparkling', 'California'],
                'region' => 'california',
            ],

            // Sweet Wines
            [
                'name' => 'Late Harvest Riesling',
                'description' => '<p>Luscious sweet Riesling with honey and apricot flavors. Perfect for dessert pairings.</p>',
                'price' => 229900,
                'discount_type' => 'percentage',
                'discount_value' => 12,
                'stock_count' => 22,
                'stock_alert_threshold' => 5,
                'categories' => ['Sweet Wine', 'White Wine', 'Washington'],
                'region' => 'washington',
            ],
            [
                'name' => 'Moscato d\'Asti',
                'description' => '<p>Lightly sparkling sweet Moscato with floral and peach notes. Delightfully refreshing.</p>',
                'price' => 139900,
                'discount_type' => 'percentage',
                'discount_value' => 18,
                'stock_count' => 50,
                'stock_alert_threshold' => 12,
                'categories' => ['Sweet Wine', 'Sparkling', 'California'],
                'region' => 'california',
            ],

            // Additional Red Wines
            [
                'name' => 'Zinfandel Reserve',
                'description' => '<p>Bold Zinfandel with jammy fruit flavors and spice. A California classic.</p>',
                'price' => 189900,
                'discount_type' => 'percentage',
                'discount_value' => 10,
                'stock_count' => 33,
                'stock_alert_threshold' => 8,
                'categories' => ['Red Wine', 'California'],
                'region' => 'california',
            ],
            [
                'name' => 'Malbec Estate',
                'description' => '<p>Rich Malbec with dark fruit and chocolate notes. Full-bodied and smooth.</p>',
                'price' => 199900,
                'discount_type' => null,
                'discount_value' => null,
                'stock_count' => 27,
                'stock_alert_threshold' => 6,
                'categories' => ['Red Wine', 'California'],
                'region' => 'republic-of-georgia',
            ],
            [
                'name' => 'Sangiovese Toscana',
                'description' => '<p>Italian-style Sangiovese with cherry and herb notes. Medium-bodied and food-friendly.</p>',
                'price' => 179900,
                'discount_type' => 'percentage',
                'discount_value' => 15,
                'stock_count' => 30,
                'stock_alert_threshold' => 8,
                'categories' => ['Red Wine', 'California'],
                'region' => 'california',
            ],

            // Additional White Wines
            [
                'name' => 'Pinot Grigio',
                'description' => '<p>Crisp and light Pinot Grigio with citrus and pear notes. Perfect for warm days.</p>',
                'price' => 159900,
                'discount_type' => 'percentage',
                'discount_value' => 10,
                'stock_count' => 45,
                'stock_alert_threshold' => 10,
                'categories' => ['White Wine', 'California'],
                'region' => 'california',
            ],
            [
                'name' => 'Viognier Reserve',
                'description' => '<p>Aromatic Viognier with peach and floral notes. Rich and full-bodied white wine.</p>',
                'price' => 199900,
                'discount_type' => null,
                'discount_value' => null,
                'stock_count' => 20,
                'stock_alert_threshold' => 5,
                'categories' => ['White Wine', 'Washington'],
                'region' => 'washington',
            ],
        ];

        foreach ($products as $index => $productData) {
            $user = $users->random();

            $slug = Str::slug($productData['name']);
            $counter = 1;
            $originalSlug = $slug;
            while (Product::where('slug', $slug)->exists()) {
                $slug = $originalSlug . '-' . $counter++;
            }

            // Get region_id from region slug
            $regionId = null;
            if (!empty($productData['region']) && isset($regions[$productData['region']])) {
                $regionId = $regions[$productData['region']]->id;
            }

            $product = Product::create([
                'user_id' => $user->id,
                'region_id' => $regionId,
                'name' => $productData['name'],
                'slug' => $slug,
                'description' => $productData['description'],
                'price' => $productData['price'],
                'discount_type' => $productData['discount_type'],
                'discount_value' => $productData['discount_value'],
                'stock_count' => $productData['stock_count'],
                'stock_alert_threshold' => $productData['stock_alert_threshold'],
                'sku' => 'WINE-' . strtoupper(Str::random(8)),
                'status' => 'published',
                'moderation_status' => 'approved',
                'moderated_at' => now(),
                'published_at' => now()->subDays(rand(1, 60)),
                'sales_count' => rand(0, 150),
                'views_count' => rand(100, 800),
            ]);

            // Add product image from public/images/products/
            // Images start from product-02.png (no product-01.png exists)
            // Map product index to image number: index 0 -> product-02.png, index 1 -> product-03.png, etc.
            $imageNumber = str_pad($index + 2, 2, '0', STR_PAD_LEFT);
            $imagePath = public_path("images/products/product-{$imageNumber}.png");

            if (file_exists($imagePath)) {
                // Copy the file to temporary locations first to avoid moving/deleting the original
                // We need separate copies because addMedia() may move/consume the file
                $tempDir = storage_path('app/temp');
                if (!is_dir($tempDir)) {
                    mkdir($tempDir, 0755, true);
                }

                $tempPath1 = $tempDir . '/product-' . uniqid() . '-1.png';
                $tempPath2 = $tempDir . '/product-' . uniqid() . '-2.png';

                copy($imagePath, $tempPath1);
                copy($imagePath, $tempPath2);

                // Add as featured image (first image)
                $product->addMedia(new File($tempPath1))
                    ->toMediaCollection('featured');

                // Also add to images collection for gallery
                $product->addMedia(new File($tempPath2))
                    ->toMediaCollection('images');
            }

            // Attach to categories
            $productCategories = $productData['categories'] ?? [];
            foreach ($productCategories as $categoryName) {
                $category = $categories->firstWhere('name', $categoryName);
                if ($category) {
                    $product->categories()->attach($category->id);
                }
            }

            // Add More Information tab
            ProductAttribute::create([
                'product_id' => $product->id,
                'title' => 'More Information',
                'content' => $this->getMoreInformation($productData['name']),
                'sort_order' => 1,
            ]);
        }

        $this->command->info('Created ' . count($products) . ' wine products.');
    }

    /**
     * Generate More Information content for a product
     */
    private function getMoreInformation(string $productName): string
    {
        return <<<HTML
<h3>About This Wine</h3>
<p>{$productName} is crafted with care using traditional winemaking techniques combined with modern innovations. Our winemakers carefully select the finest grapes to ensure exceptional quality in every bottle.</p>

<h3>Storage Recommendations</h3>
<ul>
<li>Store in a cool, dark place between 12-18°C (54-64°F)</li>
<li>Keep bottles on their side to keep the cork moist</li>
<li>Avoid exposure to direct sunlight and temperature fluctuations</li>
<li>Ideal humidity level: 60-70%</li>
</ul>

<h3>Serving Suggestions</h3>
<ul>
<li>Red wines: Serve at 16-18°C (61-64°F)</li>
<li>White wines: Serve at 8-12°C (46-54°F)</li>
<li>Sparkling wines: Serve at 6-8°C (43-46°F)</li>
<li>Allow red wines to breathe for 15-30 minutes before serving</li>
</ul>

<h3>Food Pairing</h3>
<p>This wine pairs excellently with a variety of dishes. Consider serving with grilled meats, aged cheeses, pasta dishes, or hearty stews. The complex flavors complement both simple and sophisticated cuisine.</p>

<h3>Quality Assurance</h3>
<p>All our wines undergo rigorous quality control processes. Each bottle is inspected before shipping to ensure you receive a perfect product. We stand behind the quality of our wines with our satisfaction guarantee.</p>
HTML;
    }
}
