<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Helpers\PaginationHelper;
use App\Http\Requests\Product\StoreProductRequest;
use App\Http\Requests\Product\UpdateProductRequest;
use App\Models\ModerationSetting;
use App\Models\Product;
use App\Models\Category;
use App\Models\Region;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    /**
     * Display a listing of products for the seller.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        $products = Product::query()
            ->select([
                'id', 'user_id', 'name', 'slug', 'price', 'discount_type', 'discount_value',
                'stock_count', 'stock_alert_threshold', 'status', 'moderation_status', 'published_at', 'sales_count',
                'views_count', 'created_at'
            ])
            ->with(['media', 'categories:id,name,slug', 'seller:id,name'])
            // Only filter by user_id for non-admin users
            ->when(!$user->hasRole(['ADMIN', 'SUPER']), function ($query) use ($user) {
                $query->where('user_id', $user->id);
            })
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->get('search');
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('sku', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('status'), function ($query) use ($request) {
                $query->where('status', $request->get('status'));
            })
            ->when($request->filled('moderation'), function ($query) use ($request) {
                $query->where('moderation_status', $request->get('moderation'));
            })
            ->when($request->filled('category'), function ($query) use ($request) {
                $query->whereHas('categories', function ($q) use ($request) {
                    $q->where('categories.id', $request->get('category'));
                });
            })
            ->when($request->filled('stock'), function ($query) use ($request) {
                match ($request->get('stock')) {
                    'in_stock' => $query->inStock(),
                    'low_stock' => $query->lowStock(),
                    'out_of_stock' => $query->outOfStock(),
                    default => null,
                };
            })
            ->latest()
            ->paginate(PaginationHelper::getPerPage($request->get('per_page'), 25))
            ->withQueryString();

        // Transform products with computed attributes
        $products->through(function ($product) {
            $product->featured_image_url = $product->featured_image_url;
            $product->price_in_taka = $product->price_in_taka;
            $product->formatted_price = $product->formatted_price;
            $product->formatted_discounted_price = $product->formatted_discounted_price;
            $product->discount_percentage = $product->discount_percentage;
            $product->average_rating = $product->average_rating;
            $product->review_count = $product->review_count;
            return $product;
        });

        $categories = Category::query()
            ->select('id', 'name')
            ->active()
            ->ordered()
            ->get();

        return Inertia::render('dashboard/products/index', [
            'products' => $products,
            'categories' => $categories,
            'filters' => [
                'search' => $request->get('search', ''),
                'status' => $request->get('status', ''),
                'moderation' => $request->get('moderation', ''),
                'category' => $request->get('category', ''),
                'stock' => $request->get('stock', ''),
            ],
        ]);
    }

    /**
     * Show the form for creating a new product.
     */
    public function create(): Response
    {
        $categories = Category::query()
            ->select('id', 'name', 'parent_id')
            ->active()
            ->ordered()
            ->get();

        $regions = Region::query()
            ->select('id', 'name')
            ->active()
            ->ordered()
            ->get();

        return Inertia::render('dashboard/products/create', [
            'categories' => $categories,
            'regions' => $regions,
        ]);
    }

    /**
     * Store a newly created product.
     */
    public function store(StoreProductRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        // Generate unique slug
        $slug = Str::slug($validated['name']);
        $originalSlug = $slug;
        $counter = 1;
        while (Product::where('slug', $slug)->exists()) {
            $slug = $originalSlug . '-' . $counter++;
        }

        // Determine moderation status
        $moderationStatus = 'auto';
        $publishedAt = null;

        if ($validated['status'] === 'published') {
            if (ModerationSetting::productsRequireApproval()) {
                $moderationStatus = 'pending';
            }
            $publishedAt = now();
        }

        $product = Product::create([
            'user_id' => $user->id,
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'],
            'price' => (int) round($validated['price'] * 100), // Convert to cents
            'discount_type' => $validated['discount_type'] ?? null,
            'discount_value' => $this->calculateDiscountValue($validated),
            'stock_count' => $validated['stock_count'],
            'stock_alert_threshold' => $validated['stock_alert_threshold'] ?? 5,
            'sku' => $validated['sku'] ?? null,
            'status' => $validated['status'],
            'region_id' => $validated['region_id'] ?? null,
            'moderation_status' => $moderationStatus,
            'published_at' => $publishedAt,
        ]);

        // Sync categories
        if (!empty($validated['category_ids'])) {
            $product->categories()->sync($validated['category_ids']);
        }

        // Save product attributes (custom tabs)
        if (!empty($validated['attributes'])) {
            foreach ($validated['attributes'] as $index => $attribute) {
                if (!empty($attribute['title']) && !empty($attribute['content'])) {
                    $product->attributes()->create([
                        'title' => $attribute['title'],
                        'content' => $attribute['content'],
                        'sort_order' => $index,
                    ]);
                }
            }
        }

        // Handle images upload - first image is featured, rest are gallery
        if ($request->hasFile('images')) {
            $images = $request->file('images');
            foreach ($images as $index => $image) {
                if ($index === 0) {
                    // First image goes to featured collection
                    $product->addMedia($image)
                        ->toMediaCollection('featured');
                } else {
                    // Rest go to images collection
                    $product->addMedia($image)
                        ->toMediaCollection('images');
                }
            }
        }

        $message = $moderationStatus === 'pending'
            ? 'Product created successfully and is pending approval.'
            : 'Product created successfully.';

        return redirect()
            ->route('management.products.index')
            ->with('success', $message);
    }

    /**
     * Display the specified product.
     */
    public function show(Request $request, Product $product): Response
    {
        $product->load(['categories:id,name,slug', 'media', 'moderator:id,name']);

        // Calculate total revenue from order items
        $totalRevenue = $product->orderItems()->sum('total');

        $product->featured_image_url = $product->featured_image_url;
        $product->image_urls = $product->image_urls;
        $product->price_in_taka = $product->price_in_taka;
        $product->discount_value_in_taka = $product->discount_value_in_taka;
        $product->formatted_price = $product->formatted_price;
        $product->formatted_discounted_price = $product->formatted_discounted_price;
        $product->formatted_discount_amount = $product->formatted_discount_amount;
        $product->discount_percentage = $product->discount_percentage;
        $product->total_revenue = $totalRevenue;
        $product->formatted_total_revenue = 'KShs ' . number_format($totalRevenue / 100, 2);
        $product->average_rating = $product->average_rating;
        $product->review_count = $product->review_count;
        $product->rating_distribution = $product->rating_distribution;

        // Get paginated reviews
        $reviews = $product->reviews()
            ->with(['user:id,name,username,avatar', 'user.roles:id,name'])
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('dashboard/products/show', [
            'product' => $product,
            'reviews' => $reviews,
        ]);
    }

    /**
     * Show the form for editing the specified product.
     */
    public function edit(Request $request, Product $product): Response
    {
        $product->load(['categories:id,name', 'region:id,name', 'attributes', 'media']);
        $product->featured_image_url = $product->featured_image_url;
        $product->image_urls = $product->image_urls;
        $product->price_in_taka = $product->price_in_taka;
        $product->discount_value_in_taka = $product->discount_value_in_taka;
        $product->formatted_discounted_price = $product->formatted_discounted_price;
        $product->discount_percentage = $product->discount_percentage;
        $product->category_ids = $product->categories->pluck('id')->toArray();

        // Get all images with IDs for removal
        $product->gallery_images = $product->getMedia('images')->map(fn($media) => [
            'id' => $media->id,
            'url' => $media->getUrl(),
        ])->toArray();

        $categories = Category::query()
            ->select('id', 'name', 'parent_id')
            ->active()
            ->ordered()
            ->get();

        $regions = Region::query()
            ->select('id', 'name')
            ->active()
            ->ordered()
            ->get();

        return Inertia::render('dashboard/products/edit', [
            'product' => $product,
            'categories' => $categories,
            'regions' => $regions,
        ]);
    }

    /**
     * Update the specified product.
     */
    public function update(UpdateProductRequest $request, Product $product): RedirectResponse
    {
        $validated = $request->validated();

        // Generate unique slug if name changed
        if ($validated['name'] !== $product->name) {
            $slug = Str::slug($validated['name']);
            $originalSlug = $slug;
            $counter = 1;
            while (Product::where('slug', $slug)->where('id', '!=', $product->id)->exists()) {
                $slug = $originalSlug . '-' . $counter++;
            }
        } else {
            $slug = $product->slug;
        }

        // Determine moderation status on republish
        $moderationStatus = $product->moderation_status;
        $publishedAt = $product->published_at;

        // If publishing and moderation is required, reset to pending
        if ($validated['status'] === 'published' && $product->status !== 'published') {
            if (ModerationSetting::productsRequireApproval()) {
                $moderationStatus = 'pending';
            }
            $publishedAt = now();
        }

        // If editing a published product and moderation is on, reset to pending
        if ($product->status === 'published' && $validated['status'] === 'published') {
            if (ModerationSetting::productsRequireApproval() && $product->moderation_status !== 'pending') {
                $moderationStatus = 'pending';
            }
        }

        $product->update([
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'],
            'price' => (int) round($validated['price'] * 100), // Convert to cents
            'discount_type' => $validated['discount_type'] ?? null,
            'discount_value' => $this->calculateDiscountValue($validated),
            'stock_count' => $validated['stock_count'],
            'stock_alert_threshold' => $validated['stock_alert_threshold'] ?? 5,
            'sku' => $validated['sku'] ?? null,
            'status' => $validated['status'],
            'region_id' => $validated['region_id'] ?? null,
            'moderation_status' => $moderationStatus,
            'published_at' => $publishedAt,
        ]);

        // Sync categories
        if (!empty($validated['category_ids'])) {
            $product->categories()->sync($validated['category_ids']);
        }

        // Update product attributes (custom tabs)
        // Delete existing attributes and recreate
        $product->attributes()->delete();
        if (!empty($validated['attributes'])) {
            foreach ($validated['attributes'] as $index => $attribute) {
                if (!empty($attribute['title']) && !empty($attribute['content'])) {
                    $product->attributes()->create([
                        'title' => $attribute['title'],
                        'content' => $attribute['content'],
                        'sort_order' => $index,
                    ]);
                }
            }
        }

        // Handle featured image removal
        if ($validated['remove_featured_image'] ?? false) {
            $product->clearMediaCollection('featured');
        }

        // Remove specified gallery images by index
        if (!empty($validated['removed_images'])) {
            $allMedia = $product->getMedia('images');
            foreach ($validated['removed_images'] as $index) {
                if (isset($allMedia[$index])) {
                    $allMedia[$index]->delete();
                }
            }
        }

        // Handle new images upload - first image is featured if no existing featured
        if ($request->hasFile('images')) {
            $images = $request->file('images');
            $hasFeatured = $product->getFirstMedia('featured') !== null;

            foreach ($images as $index => $image) {
                if ($index === 0 && !$hasFeatured) {
                    // First new image becomes featured if none exists
                    $product->clearMediaCollection('featured');
                    $product->addMedia($image)
                        ->toMediaCollection('featured');
                } else {
                    $product->addMedia($image)
                        ->toMediaCollection('images');
                }
            }
        }

        $message = $moderationStatus === 'pending'
            ? 'Product updated successfully and is pending approval.'
            : 'Product updated successfully.';

        return redirect()
            ->route('management.products.index')
            ->with('success', $message);
    }

    /**
     * Remove the specified product.
     */
    public function destroy(Request $request, Product $product): RedirectResponse
    {
        // Check if product has orders
        if ($product->orderItems()->exists()) {
            // Soft delete instead
            $product->delete();
            return redirect()
                ->route('management.products.index')
                ->with('success', 'Product has been archived (order history preserved).');
        }

        // Hard delete if no orders
        $product->clearMediaCollection('featured');
        $product->clearMediaCollection('images');
        $product->categories()->detach();
        $product->forceDelete();

        return redirect()
            ->route('management.products.index')
            ->with('success', 'Product deleted successfully.');
    }

    /**
     * Calculate discount value based on type.
     * For percentage: store as-is (0-100)
     * For flat: convert to paisa
     */
    private function calculateDiscountValue(array $validated): ?int
    {
        if (empty($validated['discount_type']) || empty($validated['discount_value'])) {
            return null;
        }

        if ($validated['discount_type'] === 'percentage') {
            return (int) $validated['discount_value'];
        }

        // Flat discount - convert to paisa
        return (int) round($validated['discount_value'] * 100);
    }
}
