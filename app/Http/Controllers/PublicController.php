<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Event;
use App\Models\HomepageOffer;
use App\Models\OrderDiscount;
use App\Models\Product;
use App\Models\Region;
use App\Models\Testimonial;
use App\Models\Cms\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Laravel\Fortify\Features;

class PublicController extends Controller
{
    /**
     * Home page
     */
    public function home()
    {
        return Inertia::render('home', [
            'canRegister' => Features::enabled(Features::registration()),
            'bestSellers' => Product::getBestSellers(10),
            'products' => Product::getLatestProducts(20),
            'beersSpirits' => Product::getByCategoryKeywords(
                ['beer', 'spirit', 'whisky', 'whiskey', 'vodka', 'gin', 'rum', 'brandy', 'tequila'],
                12
            ),
            'events' => $this->getUpcomingEvents(3),
            'testimonials' => $this->getTestimonials(),
            'offers' => $this->getOffers(),
            'offersVisible' => $this->isOffersVisible(),
            'homepageOffers' => $this->getHomepageOffers(),
            'seo' => [
                'title' => 'KenyaCaliforniaWines - Premium Wine Shop in Kenya',
                'description' => 'Discover premium wines at KenyaCaliforniaWines. Shop our curated selection of fine wines, attend exclusive wine tasting events, and experience exceptional service. Free delivery on orders above KShs 5,000.',
                'canonical' => url('/'),
                'ogImage' => asset('images/logo.png'),
                'keywords' => 'wine shop Kenya, premium wines, California wines, wine delivery Kenya, wine tasting events',
            ],
        ]);
    }

    /**
     * Shop page with filters
     */
    public function shop(Request $request)
    {
        $products = $this->getFilteredProducts($request);

        return Inertia::render('shop', [
            'products' => $products,
            'categories' => $this->getCategoriesWithCounts($request),
            'regions' => $this->getRegionsWithCounts($request),
            'priceRange' => $this->getPriceRange(),
            'filters' => [
                'q' => $request->get('q', ''),
                'category' => $request->get('category', ''),
                'region' => $request->get('region', ''),
                'min_price' => $request->get('min_price', ''),
                'max_price' => $request->get('max_price', ''),
                'min_rating' => $request->get('min_rating', ''),
                'sort' => $request->get('sort', 'best_selling'),
            ],
        ]);
    }

    /**
     * Product detail page
     */
    public function productShow(Request $request, Product $product)
    {
        if (!$product->isVisible()) {
            abort(404);
        }

        $product->increment('views_count');
        $product->load(['categories:id,name,slug', 'region:id,name,slug', 'attributes', 'media', 'seller:id,name']);
        $product->formatForDetail();

        $reviews = $this->getProductReviews($product, $request);

        return Inertia::render('products/show', [
            'product' => $product,
            'relatedProducts' => $product->getRelatedProducts(8),
            'reviews' => $reviews,
            'seo' => [
                'title' => $product->name,
                'description' => str($product->description)->stripTags()->limit(160)->toString()
                    ?: "Shop {$product->name} at KenyaCaliforniaWines. Premium wines delivered to your door.",
                'canonical' => url("/products/{$product->slug}"),
                'ogImage' => $product->featured_image_url,
                'ogType' => 'product',
                'keywords' => $product->categories->pluck('name')->implode(', ') . ', wine, Kenya wines',
            ],
        ]);
    }

    /**
     * Search suggestions API
     */
    public function searchSuggestions(Request $request)
    {
        $query = $request->get('q', '');

        if (strlen($query) < 3) {
            return response()->json([]);
        }

        $products = Product::query()
            ->select(['id', 'name', 'slug', 'price', 'discount_type', 'discount_value'])
            ->with(['media'])
            ->visible()
            ->inStock()
            ->where(function ($q) use ($query) {
                $q->where('name', 'like', "%{$query}%")
                  ->orWhere('description', 'like', "%{$query}%");
            })
            ->orderBy('sales_count', 'desc')
            ->limit(8)
            ->get()
            ->map(fn($product) => [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'price' => $product->formatted_price,
                'discounted_price' => $product->hasDiscount() ? $product->formatted_discounted_price : null,
                'image' => $product->featured_image_url,
            ]);

        return response()->json($products);
    }

    // ==================== PRIVATE HELPER METHODS ====================

    /**
     * Get filtered products for shop page
     */
    private function getFilteredProducts(Request $request)
    {
        $query = Product::query()
            ->selectForCard()
            ->withFrontendRelations()
            ->visible()
            ->inStock();

        // Search by name/description
        if ($request->filled('q')) {
            $searchTerm = $request->get('q');
            $query->where(function ($q) use ($searchTerm) {
                $q->where('name', 'like', "%{$searchTerm}%")
                  ->orWhere('description', 'like', "%{$searchTerm}%");
            });
        }

        // Filter by category
        if ($request->filled('category')) {
            $query->whereHas('categories', function ($q) use ($request) {
                $q->where('categories.id', $request->get('category'));
            });
        }

        // Filter by region
        if ($request->filled('region')) {
            $query->where('region_id', $request->get('region'));
        }

        // Filter by price range
        if ($request->filled('min_price')) {
            $minPrice = (int)($request->get('min_price') * 100);
            $query->where('price', '>=', $minPrice);
        }
        if ($request->filled('max_price')) {
            $maxPrice = (int)($request->get('max_price') * 100);
            $query->where('price', '<=', $maxPrice);
        }

        // Filter by rating
        if ($request->filled('min_rating')) {
            $minRating = (float)$request->get('min_rating');
            $query->whereHas('reviews', function ($q) use ($minRating) {
                $q->selectRaw('product_id, AVG(rating) as avg_rating')
                  ->groupBy('product_id')
                  ->havingRaw('AVG(rating) >= ?', [$minRating]);
            });
        }

        // Sort
        $sortBy = $request->get('sort', 'best_selling');
        match ($sortBy) {
            'price_low' => $query->orderBy('price', 'asc'),
            'price_high' => $query->orderBy('price', 'desc'),
            'newest' => $query->latest('published_at'),
            default => $query->orderBy('sales_count', 'desc'),
        };

        $products = $query->paginate(24)->appends($request->query());

        // Format products
        $products->through(fn($product) => $product->formatForFrontend());

        return $products;
    }

    /**
     * Get product reviews with pagination
     */
    private function getProductReviews(Product $product, Request $request)
    {
        $sortBy = $request->get('review_sort', 'latest');

        $reviewsQuery = $product->reviews()->with(['user:id,name,username,avatar']);

        match ($sortBy) {
            'top' => $reviewsQuery->orderBy('rating', 'desc')->latest(),
            default => $reviewsQuery->latest(),
        };

        return $reviewsQuery->paginate(5)->appends($request->query());
    }

    /**
     * Get upcoming events (cached)
     */
    private function getUpcomingEvents(int $limit = 3): array
    {
        try {
            if (!Schema::hasTable('events')) {
                return [];
            }

            return Cache::remember('home_events', 300, function () use ($limit) {
                return Event::query()
                    ->select([
                        'id', 'title', 'slug', 'short_description',
                        'event_date', 'start_time', 'end_time', 'location', 'venue',
                        'price_per_ticket', 'early_bird_type', 'early_bird_price',
                        'early_bird_ends_at', 'early_bird_ticket_limit',
                        'max_capacity', 'available_tickets',
                        'status', 'is_featured', 'bookings_count',
                    ])
                    ->with(['media'])
                    ->upcoming()
                    ->orderBy('event_date', 'asc')
                    ->limit($limit)
                    ->get()
                    ->map(fn($event) => $this->formatEvent($event))
                    ->values()
                    ->toArray();
            });
        } catch (\Exception $e) {
            return [];
        }
    }

    /**
     * Format event for frontend
     */
    private function formatEvent(Event $event): array
    {
        $eventDate = $event->event_date;
        $startTime = $event->start_time;
        $endTime = $event->end_time;

        if ($eventDate instanceof \Carbon\Carbon || $eventDate instanceof \DateTime) {
            $eventDate = $eventDate->format('Y-m-d');
        }
        if ($startTime instanceof \Carbon\Carbon || $startTime instanceof \DateTime) {
            $startTime = $startTime->format('H:i:s');
        }
        if ($endTime instanceof \Carbon\Carbon || $endTime instanceof \DateTime) {
            $endTime = $endTime->format('H:i:s');
        }

        return [
            'id' => $event->id,
            'title' => $event->title,
            'slug' => $event->slug,
            'short_description' => $event->short_description,
            'event_date' => $eventDate,
            'start_time' => $startTime,
            'end_time' => $endTime,
            'location' => $event->location,
            'venue' => $event->venue,
            'price_per_ticket' => $event->price_per_ticket,
            'price_per_ticket_in_ksh' => $event->price_per_ticket / 100,
            'formatted_price_per_ticket' => 'KShs ' . number_format($event->price_per_ticket / 100, 2),
            'early_bird_type' => $event->early_bird_type,
            'early_bird_price' => $event->early_bird_price,
            'early_bird_price_in_ksh' => $event->early_bird_price ? ($event->early_bird_price / 100) : null,
            'early_bird_ends_at' => $event->early_bird_ends_at?->format('Y-m-d'),
            'early_bird_ticket_limit' => $event->early_bird_ticket_limit,
            'is_early_bird_active' => $event->isEarlyBirdActive(),
            'max_capacity' => $event->max_capacity,
            'available_tickets' => $event->available_tickets,
            'is_available' => $event->isAvailableForBooking(),
            'featured_image_url' => $event->featured_image_url,
        ];
    }

    /**
     * Get testimonials (cached)
     */
    private function getTestimonials()
    {
        try {
            if (!Schema::hasTable('testimonials')) {
                return collect([]);
            }

            return Cache::remember('home_testimonials', 600, function () {
                return Testimonial::published()
                    ->ordered()
                    ->get()
                    ->map(fn($t) => [
                        'id' => $t->id,
                        'name' => $t->name,
                        'text' => $t->text,
                        'location' => $t->location,
                        'avatar' => $t->avatar,
                        'rating' => $t->rating,
                    ]);
            });
        } catch (\Exception $e) {
            return collect([]);
        }
    }

    /**
     * Get offers (cached)
     */
    private function getOffers()
    {
        try {
            if (!Schema::hasTable('order_discounts')) {
                return [];
            }

            return Cache::remember('home_offers', 300, function () {
                return OrderDiscount::active()->orderBy('order_number')->get();
            });
        } catch (\Exception $e) {
            return [];
        }
    }

    /**
     * Check if offers section is visible
     */
    private function isOffersVisible(): bool
    {
        try {
            return Setting::get('offers_section_visible', 'true') === 'true';
        } catch (\Exception $e) {
            return true;
        }
    }

    /**
     * Get homepage offers (cached)
     */
    private function getHomepageOffers()
    {
        try {
            if (!Schema::hasTable('homepage_offers')) {
                return [];
            }

            return Cache::remember('homepage_offers', 300, function () {
                return HomepageOffer::active()->ordered()->get();
            });
        } catch (\Exception $e) {
            return [];
        }
    }

    /**
     * Get cached categories
     */
    private function getCachedCategories()
    {
        return Cache::remember('shop_categories', 600, function () {
            return Category::query()
                ->select('id', 'name', 'slug')
                ->active()
                ->ordered()
                ->get();
        });
    }

    /**
     * Get cached regions
     */
    private function getCachedRegions()
    {
        return Cache::remember('shop_regions', 600, function () {
            return Region::query()
                ->select('id', 'name', 'slug')
                ->active()
                ->ordered()
                ->get();
        });
    }

    /**
     * Get categories with product counts based on current filters (excluding category filter)
     */
    private function getCategoriesWithCounts(Request $request)
    {
        $query = Product::query()
            ->visible()
            ->inStock();

        // Apply filters except category
        if ($search = $request->get('q')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($regionId = $request->get('region')) {
            $query->where('region_id', $regionId);
        }

        if ($minPrice = $request->get('min_price')) {
            $query->where('price', '>=', $minPrice * 100);
        }

        if ($maxPrice = $request->get('max_price')) {
            $query->where('price', '<=', $maxPrice * 100);
        }

        // Get product IDs matching filters
        $productIds = $query->pluck('id');

        return Category::query()
            ->select('id', 'name', 'slug')
            ->active()
            ->ordered()
            ->withCount(['products' => function ($q) use ($productIds) {
                $q->whereIn('products.id', $productIds);
            }])
            ->get();
    }

    /**
     * Get regions with product counts based on current filters (excluding region filter)
     */
    private function getRegionsWithCounts(Request $request)
    {
        $query = Product::query()
            ->visible()
            ->inStock();

        // Apply filters except region
        if ($search = $request->get('q')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($categoryId = $request->get('category')) {
            $query->whereHas('categories', function ($q) use ($categoryId) {
                $q->where('categories.id', $categoryId);
            });
        }

        if ($minPrice = $request->get('min_price')) {
            $query->where('price', '>=', $minPrice * 100);
        }

        if ($maxPrice = $request->get('max_price')) {
            $query->where('price', '<=', $maxPrice * 100);
        }

        // Get product IDs matching filters
        $productIds = $query->pluck('id');

        return Region::query()
            ->select('id', 'name', 'slug')
            ->active()
            ->ordered()
            ->withCount(['products' => function ($q) use ($productIds) {
                $q->whereIn('products.id', $productIds);
            }])
            ->get();
    }

    /**
     * Get price range (cached)
     */
    private function getPriceRange(): array
    {
        return Cache::remember('shop_price_range', 600, function () {
            return [
                'min' => Product::visible()->inStock()->min('price') / 100,
                'max' => Product::visible()->inStock()->max('price') / 100,
            ];
        });
    }
}
