<?php

use App\Http\Controllers\ActivityController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\EditorMediaController;
use App\Http\Controllers\ModerationController;
use App\Http\Controllers\RegionController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProductReviewController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\PaymentMethodController;
use App\Http\Controllers\TableReservationController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\EventBookingController;
use App\Http\Controllers\BlogController;
use App\Http\Controllers\TestimonialController;
use App\Http\Controllers\Cms\SettingController;
use App\Http\Controllers\Cms\PageController;
use App\Http\Controllers\Cms\SectionController;
use App\Http\Controllers\Cms\FaqController;
use App\Http\Controllers\Cms\SeoController;
use App\Http\Controllers\Cms\CmsMediaController;
use App\Http\Controllers\Cms\LegalPageController;
use App\Http\Controllers\Admin\OrderDiscountController;
use App\Http\Controllers\Admin\HomepageOfferController;
use App\Http\Controllers\CategoryPageController;
use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    // Best sellers for carousel
    $bestSellers = \App\Models\Product::query()
        ->select([
            'id', 'user_id', 'region_id', 'name', 'slug', 'price', 'discount_type', 'discount_value',
            'stock_count', 'status', 'moderation_status', 'published_at', 'sales_count',
        ])
        ->with(['media', 'categories:id,name,slug', 'region:id,name,slug'])
        ->visible()
        ->inStock()
        ->orderBy('sales_count', 'desc')
        ->limit(10)
        ->get()
        ->map(function ($product) {
            // Format price in Kenyan Shillings (price is stored in paisa/cents)
            $priceInKsh = $product->price / 100;
            $product->formatted_price = 'KShs ' . number_format($priceInKsh, 2);

            // Calculate discounted price if applicable
            if ($product->hasDiscount()) {
                $discountedPrice = $product->discounted_price / 100;
                $product->formatted_discounted_price = 'KShs ' . number_format($discountedPrice, 2);
            } else {
                $product->formatted_discounted_price = null;
            }

            $product->featured_image_url = $product->featured_image_url;
            $product->discount_percentage = $product->discount_percentage;
            return $product;
        });

    // Products for grid section
    $products = \App\Models\Product::query()
        ->select([
            'id', 'user_id', 'region_id', 'name', 'slug', 'price', 'discount_type', 'discount_value',
            'stock_count', 'status', 'moderation_status', 'published_at', 'sales_count',
        ])
        ->with(['media', 'categories:id,name,slug', 'region:id,name,slug'])
        ->visible()
        ->inStock()
        ->latest('published_at')
        ->limit(20)
        ->get()
        ->map(function ($product) {
            // Format price in Kenyan Shillings (price is stored in paisa/cents)
            $priceInKsh = $product->price / 100;
            $product->formatted_price = 'KShs ' . number_format($priceInKsh, 2);

            // Calculate discounted price if applicable
            if ($product->hasDiscount()) {
                $discountedPrice = $product->discounted_price / 100;
                $product->formatted_discounted_price = 'KShs ' . number_format($discountedPrice, 2);
            } else {
                $product->formatted_discounted_price = null;
            }

            $product->featured_image_url = $product->featured_image_url;
            $product->discount_percentage = $product->discount_percentage;
            return $product;
        });

    // Get categories for filters
    $categories = \App\Models\Category::query()
        ->select('id', 'name', 'slug')
        ->active()
        ->ordered()
        ->get();

    // Beers & Spirits products for separate carousel
    $beersSpirits = \App\Models\Product::query()
        ->select([
            'id', 'user_id', 'region_id', 'name', 'slug', 'price', 'discount_type', 'discount_value',
            'stock_count', 'status', 'moderation_status', 'published_at', 'sales_count',
        ])
        ->with(['media', 'categories:id,name,slug', 'region:id,name,slug'])
        ->visible()
        ->inStock()
        ->whereHas('categories', function ($query) {
            $query->whereRaw('LOWER(name) LIKE ?', ['%beer%'])
                  ->orWhereRaw('LOWER(name) LIKE ?', ['%spirit%'])
                  ->orWhereRaw('LOWER(name) LIKE ?', ['%whisky%'])
                  ->orWhereRaw('LOWER(name) LIKE ?', ['%whiskey%'])
                  ->orWhereRaw('LOWER(name) LIKE ?', ['%vodka%'])
                  ->orWhereRaw('LOWER(name) LIKE ?', ['%gin%'])
                  ->orWhereRaw('LOWER(name) LIKE ?', ['%rum%'])
                  ->orWhereRaw('LOWER(name) LIKE ?', ['%brandy%'])
                  ->orWhereRaw('LOWER(name) LIKE ?', ['%tequila%']);
        })
        ->latest('published_at')
        ->limit(12)
        ->get()
        ->map(function ($product) {
            $priceInKsh = $product->price / 100;
            $product->formatted_price = 'KShs ' . number_format($priceInKsh, 2);
            if ($product->hasDiscount()) {
                $discountedPrice = $product->discounted_price / 100;
                $product->formatted_discounted_price = 'KShs ' . number_format($discountedPrice, 2);
            } else {
                $product->formatted_discounted_price = null;
            }
            $product->featured_image_url = $product->featured_image_url;
            $product->discount_percentage = $product->discount_percentage;
            return $product;
        });

    // Upcoming events for home page (only if table exists)
    $events = collect([]);
    try {
        if (\Illuminate\Support\Facades\Schema::hasTable('events')) {
            $events = \App\Models\Event::query()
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
                ->limit(3)
                ->get()
                ->map(function ($event) {
                    $eventDate = $event->event_date;
                    $startTime = $event->start_time;
                    $endTime = $event->end_time;

                    // Format dates properly
                    if ($eventDate instanceof \Carbon\Carbon || $eventDate instanceof \DateTime) {
                        $eventDate = $eventDate->format('Y-m-d');
                    } elseif (is_string($eventDate)) {
                        // Already a string
                    } else {
                        $eventDate = (string) $eventDate;
                    }

                    // Format times properly
                    if ($startTime instanceof \Carbon\Carbon || $startTime instanceof \DateTime) {
                        $startTime = $startTime->format('H:i:s');
                    } elseif (!is_string($startTime)) {
                        $startTime = (string) $startTime;
                    }

                    if ($endTime instanceof \Carbon\Carbon || $endTime instanceof \DateTime) {
                        $endTime = $endTime->format('H:i:s');
                    } elseif (!is_string($endTime)) {
                        $endTime = (string) $endTime;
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
                        'early_bird_ends_at' => $event->early_bird_ends_at ? $event->early_bird_ends_at->format('Y-m-d') : null,
                        'early_bird_ticket_limit' => $event->early_bird_ticket_limit,
                        'is_early_bird_active' => $event->isEarlyBirdActive(),
                        'max_capacity' => $event->max_capacity,
                        'available_tickets' => $event->available_tickets,
                        'is_available' => $event->isAvailableForBooking(),
                        'featured_image_url' => $event->featured_image_url,
                    ];
                })
                ->values()
                ->toArray();
        }
    } catch (\Exception $e) {
        // If events table doesn't exist or query fails, return empty collection
        $events = collect([]);
    }

    // Get published testimonials
    $testimonials = collect([]);
    try {
        if (\Illuminate\Support\Facades\Schema::hasTable('testimonials')) {
            $testimonials = \App\Models\Testimonial::published()
                ->ordered()
                ->get()
                ->map(function ($testimonial) {
                    return [
                        'id' => $testimonial->id,
                        'name' => $testimonial->name,
                        'text' => $testimonial->text,
                        'location' => $testimonial->location,
                        'avatar' => $testimonial->avatar,
                        'rating' => $testimonial->rating,
                    ];
                });
        }
    } catch (\Exception $e) {
        // Table doesn't exist yet, use empty collection
    }

    // Get active order discounts/offers
    $offers = [];
    $offersVisible = true;
    try {
        if (\Illuminate\Support\Facades\Schema::hasTable('order_discounts')) {
            $offers = \App\Models\OrderDiscount::active()->orderBy('order_number')->get();
            $offersVisible = \App\Models\Cms\Setting::get('offers_section_visible', 'true') === 'true';
        }
    } catch (\Exception $e) {
        // Table doesn't exist
    }

    // Get active homepage offers (banner section)
    $homepageOffers = [];
    try {
        if (\Illuminate\Support\Facades\Schema::hasTable('homepage_offers')) {
            $homepageOffers = \App\Models\HomepageOffer::active()->ordered()->get();
        }
    } catch (\Exception $e) {
        // Table doesn't exist
    }

    // SEO data for homepage
    $seo = [
        'title' => 'KenyaCaliforniaWines - Premium Wine Shop in Kenya',
        'description' => 'Discover premium wines at KenyaCaliforniaWines. Shop our curated selection of fine wines, attend exclusive wine tasting events, and experience exceptional service. Free delivery on orders above KShs 5,000.',
        'canonical' => url('/'),
        'ogImage' => asset('images/logo.png'),
        'keywords' => 'wine shop Kenya, premium wines, California wines, wine delivery Kenya, wine tasting events',
    ];

    return Inertia::render('home', [
        'canRegister' => Features::enabled(Features::registration()),
        'bestSellers' => $bestSellers,
        'products' => $products,
        'beersSpirits' => $beersSpirits,
        'events' => $events,
        'testimonials' => $testimonials,
        'offers' => $offers,
        'offersVisible' => $offersVisible,
        'homepageOffers' => $homepageOffers,
        'seo' => $seo,
    ]);
})->name('home');

// Shop Page
Route::get('/shop', function (Request $request) {
    $query = \App\Models\Product::query()
        ->select([
            'id', 'user_id', 'region_id', 'name', 'slug', 'price', 'discount_type', 'discount_value',
            'stock_count', 'status', 'moderation_status', 'published_at', 'sales_count',
        ])
        ->with(['media', 'categories:id,name,slug', 'region:id,name,slug'])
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
        $minPrice = (int)($request->get('min_price') * 100); // Convert to cents
        $query->where('price', '>=', $minPrice);
    }
    if ($request->filled('max_price')) {
        $maxPrice = (int)($request->get('max_price') * 100); // Convert to cents
        $query->where('price', '<=', $maxPrice);
    }

    // Filter by rating (if products have reviews)
    if ($request->filled('min_rating')) {
        $minRating = (float)$request->get('min_rating');
        $query->whereHas('reviews', function ($q) use ($minRating) {
            $q->selectRaw('product_id, AVG(rating) as avg_rating')
              ->groupBy('product_id')
              ->havingRaw('AVG(rating) >= ?', [$minRating]);
        });
    }

    // Sort options
    $sortBy = $request->get('sort', 'best_selling');
    switch ($sortBy) {
        case 'price_low':
            $query->orderBy('price', 'asc');
            break;
        case 'price_high':
            $query->orderBy('price', 'desc');
            break;
        case 'newest':
            $query->latest('published_at');
            break;
        case 'best_selling':
        default:
            $query->orderBy('sales_count', 'desc');
            break;
    }

    $products = $query->paginate(24)->appends($request->query());

    // Format products
    $products->through(function ($product) {
        $priceInKsh = $product->price / 100;
        $product->formatted_price = 'KShs ' . number_format($priceInKsh, 2);

        if ($product->hasDiscount()) {
            $discountedPrice = $product->discounted_price / 100;
            $product->formatted_discounted_price = 'KShs ' . number_format($discountedPrice, 2);
        } else {
            $product->formatted_discounted_price = null;
        }

        $product->featured_image_url = $product->featured_image_url;
        $product->discount_percentage = $product->discount_percentage;
        $product->average_rating = $product->average_rating;
        $product->review_count = $product->review_count;
        return $product;
    });

    // Get all categories for filters (cached for 10 minutes)
    $categories = cache()->remember('shop_categories', 600, function () {
        return \App\Models\Category::query()
            ->select('id', 'name', 'slug')
            ->active()
            ->ordered()
            ->get();
    });

    // Get regions for filters (cached for 10 minutes)
    $regions = cache()->remember('shop_regions', 600, function () {
        return \App\Models\Region::query()
            ->select('id', 'name', 'slug')
            ->active()
            ->ordered()
            ->get();
    });

    // Get price range
    $priceRange = [
        'min' => \App\Models\Product::visible()->inStock()->min('price') / 100,
        'max' => \App\Models\Product::visible()->inStock()->max('price') / 100,
    ];

    return Inertia::render('shop', [
        'products' => $products,
        'categories' => $categories,
        'regions' => $regions,
        'priceRange' => $priceRange,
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
})->name('shop');

// Dedicated Category Pages
Route::get('/wines', [CategoryPageController::class, 'wines'])->name('category.wines');
Route::get('/spirits-beers', [CategoryPageController::class, 'spiritsBeers'])->name('category.spirits-beers');
Route::get('/mixers', [CategoryPageController::class, 'mixers'])->name('category.mixers');
Route::get('/gifting', [CategoryPageController::class, 'gifting'])->name('category.gifting');
Route::get('/tastings', [CategoryPageController::class, 'tastings'])->name('category.tastings');
Route::get('/exclusive-offers', [CategoryPageController::class, 'exclusiveOffers'])->name('category.exclusive-offers');
Route::get('/reds', [CategoryPageController::class, 'reds'])->name('category.reds');
Route::get('/whites', [CategoryPageController::class, 'whites'])->name('category.whites');
Route::get('/rose', [CategoryPageController::class, 'rose'])->name('category.rose');
Route::get('/sweet', [CategoryPageController::class, 'sweet'])->name('category.sweet');
Route::get('/wine-gifts', [CategoryPageController::class, 'wineGifts'])->name('category.wine-gifts');
Route::get('/wholesale', [CategoryPageController::class, 'wholesale'])->name('category.wholesale');

// Search Suggestions API
Route::get('/api/search-suggestions', function (Request $request) {
    $query = $request->get('q', '');

    if (strlen($query) < 3) {
        return response()->json([]);
    }

    $products = \App\Models\Product::query()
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
        ->map(function ($product) {
            return [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'price' => $product->formatted_price,
                'discounted_price' => $product->hasDiscount() ? $product->formatted_discounted_price : null,
                'image' => $product->featured_image_url,
            ];
        });

    return response()->json($products);
});

// Product Reviews (public - requires auth)
Route::post('/api/products/{productId}/reviews', [ProductReviewController::class, 'store'])
    ->name('products.reviews.store');

// Public Product Show Page
Route::get('/products/{product:slug}', function (Request $request, \App\Models\Product $product) {
    // Check if product is visible
    if (!$product->isVisible()) {
        abort(404);
    }

    // Increment view count
    $product->increment('views_count');

    // Load relationships
    $product->load(['categories:id,name,slug', 'region:id,name,slug', 'attributes', 'media', 'seller:id,name']);

    // Format product data
    $priceInKsh = $product->price / 100;
    $product->formatted_price = 'KShs ' . number_format($priceInKsh, 2);

    if ($product->hasDiscount()) {
        $discountedPrice = $product->discounted_price / 100;
        $product->formatted_discounted_price = 'KShs ' . number_format($discountedPrice, 2);
    } else {
        $product->formatted_discounted_price = null;
    }

    $product->featured_image_url = $product->featured_image_url;
    $product->image_urls = $product->image_urls;
    $product->discount_percentage = $product->discount_percentage;
    $product->average_rating = $product->average_rating;
    $product->review_count = $product->review_count;
    $product->rating_distribution = $product->rating_distribution;

    // Get related products (same categories or region, exclude current product)
    $categoryIds = $product->categories->pluck('id');
    $relatedProducts = \App\Models\Product::query()
        ->select([
            'id', 'user_id', 'region_id', 'name', 'slug', 'price', 'discount_type', 'discount_value',
            'stock_count', 'status', 'moderation_status', 'published_at', 'sales_count',
        ])
        ->with(['media', 'categories:id,name,slug', 'region:id,name,slug'])
        ->where(function ($q) use ($categoryIds, $product) {
            $q->whereHas('categories', function ($q) use ($categoryIds) {
                $q->whereIn('categories.id', $categoryIds);
            });
            if ($product->region_id) {
                $q->orWhere('region_id', $product->region_id);
            }
        })
        ->where('id', '!=', $product->id)
        ->visible()
        ->inStock()
        ->limit(8)
        ->get()
        ->map(function ($relatedProduct) {
            $priceInKsh = $relatedProduct->price / 100;
            $relatedProduct->formatted_price = 'KShs ' . number_format($priceInKsh, 2);

            if ($relatedProduct->hasDiscount()) {
                $discountedPrice = $relatedProduct->discounted_price / 100;
                $relatedProduct->formatted_discounted_price = 'KShs ' . number_format($discountedPrice, 2);
            } else {
                $relatedProduct->formatted_discounted_price = null;
            }

            $relatedProduct->featured_image_url = $relatedProduct->featured_image_url;
            $relatedProduct->discount_percentage = $relatedProduct->discount_percentage;
            return $relatedProduct;
        });

    // Get paginated reviews
    $sortBy = $request->get('review_sort', 'latest');
    $reviewsQuery = $product->reviews()
        ->with(['user:id,name,username,avatar']);

    switch ($sortBy) {
        case 'top':
            $reviewsQuery->orderBy('rating', 'desc')->latest();
            break;
        case 'latest':
        default:
            $reviewsQuery->latest();
            break;
    }

    $reviews = $reviewsQuery->paginate(5)->appends($request->query());

    // Build SEO data
    $seo = [
        'title' => $product->name,
        'description' => str($product->description)->stripTags()->limit(160)->toString() ?: "Shop {$product->name} at KenyaCaliforniaWines. Premium wines delivered to your door.",
        'canonical' => url("/products/{$product->slug}"),
        'ogImage' => $product->featured_image_url,
        'ogType' => 'product',
        'keywords' => $product->categories->pluck('name')->implode(', ') . ', wine, Kenya wines',
    ];

    return Inertia::render('products/show', [
        'product' => $product,
        'relatedProducts' => $relatedProducts,
        'reviews' => $reviews,
        'seo' => $seo,
    ]);
})->name('products.show');

// Management Login Route (public - no auth required)
Route::get('/management/login', [App\Http\Controllers\Auth\ManagementLoginController::class, 'showLoginForm'])->name('management.login');

// Management Dashboard Routes (for admin, manager, vendor, support, staff, etc.)
Route::middleware(['auth', 'verified', 'role.management'])->prefix('management')->group(function () {
    Route::get('/dashboard', [App\Http\Controllers\DashboardController::class, 'index'])->name('management.dashboard');

    // Categories (Product Categories)
    Route::get('categories', [CategoryController::class, 'index'])->name('categories.index');
    Route::get('categories/create', [CategoryController::class, 'create'])->name('categories.create');
    Route::post('categories', [CategoryController::class, 'store'])->name('categories.store');
    Route::get('categories/{category}/edit', [CategoryController::class, 'edit'])->name('categories.edit');
    Route::put('categories/{category}', [CategoryController::class, 'update'])->name('categories.update');
    Route::delete('categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');

    // Regions (Product Regions)
    Route::get('regions', [RegionController::class, 'index'])->name('regions.index');
    Route::get('regions/create', [RegionController::class, 'create'])->name('regions.create');
    Route::post('regions', [RegionController::class, 'store'])->name('regions.store');
    Route::get('regions/{region}/edit', [RegionController::class, 'edit'])->name('regions.edit');
    Route::put('regions/{region}', [RegionController::class, 'update'])->name('regions.update');
    Route::delete('regions/{region}', [RegionController::class, 'destroy'])->name('regions.destroy');

    // Editor Media Upload
    Route::post('editor/upload', [EditorMediaController::class, 'upload'])->name('editor.upload');
    Route::delete('editor/image', [EditorMediaController::class, 'destroy'])->name('editor.destroy');

    // Activities
    Route::get('activities', [ActivityController::class, 'index'])->name('activities.index');
    Route::get('activities/{activity}', [ActivityController::class, 'show'])->name('activities.show');

    // Notifications
    Route::get('notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('notifications/{notification}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('notifications/read-all', [NotificationController::class, 'markAllAsRead'])->name('notifications.read-all');
    Route::delete('notifications/{notification}', [NotificationController::class, 'destroy'])->name('notifications.destroy');

    // Moderation (Products)
    Route::get('moderation', [ModerationController::class, 'index'])->name('moderation.index');
    Route::post('moderation/products/{product}/approve', [ModerationController::class, 'approveProduct'])->name('moderation.products.approve');
    Route::post('moderation/products/{product}/reject', [ModerationController::class, 'rejectProduct'])->name('moderation.products.reject');
    Route::post('moderation/settings', [ModerationController::class, 'updateSettings'])->name('moderation.settings.update');

    // Order Discounts (Checkout Discounts by Order Number)
    Route::prefix('order-discounts')->name('order-discounts.')->group(function () {
        Route::get('/', [OrderDiscountController::class, 'index'])->name('index');
        Route::post('/', [OrderDiscountController::class, 'store'])->name('store');
        Route::put('/{orderDiscount}', [OrderDiscountController::class, 'update'])->name('update');
        Route::delete('/{orderDiscount}', [OrderDiscountController::class, 'destroy'])->name('destroy');
        Route::post('/toggle-visibility', [OrderDiscountController::class, 'toggleVisibility'])->name('toggle-visibility');
    });

    // Homepage Offers (Banner Section)
    Route::prefix('homepage-offers')->name('homepage-offers.')->group(function () {
        Route::get('/', [HomepageOfferController::class, 'index'])->name('index');
        Route::post('/', [HomepageOfferController::class, 'store'])->name('store');
        Route::put('/{homepageOffer}', [HomepageOfferController::class, 'update'])->name('update');
        Route::delete('/{homepageOffer}', [HomepageOfferController::class, 'destroy'])->name('destroy');
        Route::post('/{homepageOffer}/toggle', [HomepageOfferController::class, 'toggleStatus'])->name('toggle');
        Route::post('/reorder', [HomepageOfferController::class, 'reorder'])->name('reorder');
    });

    // Users
    Route::get('users', [UserController::class, 'index'])->name('users.index');
    Route::post('users', [UserController::class, 'store'])->name('users.store');
    Route::get('users/{user:id}', [UserController::class, 'show'])->name('users.show');
    Route::put('users/{user:id}', [UserController::class, 'update'])->name('users.update');
    Route::delete('users/{user:id}', [UserController::class, 'destroy'])->name('users.destroy');
    Route::post('users/{user:id}/ban', [UserController::class, 'ban'])->name('users.ban');
    Route::post('users/{user:id}/unban', [UserController::class, 'unban'])->name('users.unban');

    // Roles
    Route::get('roles', [RoleController::class, 'index'])->name('roles.index');
    Route::get('roles/create', [RoleController::class, 'create'])->name('roles.create');
    Route::post('roles', [RoleController::class, 'store'])->name('roles.store');
    Route::get('roles/{role}', [RoleController::class, 'show'])->name('roles.show');
    Route::get('roles/{role}/edit', [RoleController::class, 'edit'])->name('roles.edit');
    Route::put('roles/{role}', [RoleController::class, 'update'])->name('roles.update');
    Route::delete('roles/{role}', [RoleController::class, 'destroy'])->name('roles.destroy');
    Route::get('roles/{role}/permissions', [RoleController::class, 'permissions'])->name('roles.permissions');
    Route::put('roles/{role}/permissions', [RoleController::class, 'updatePermissions'])->name('roles.permissions.update');

    // Products (Seller)
    Route::get('products', [ProductController::class, 'index'])->name('products.index');
    Route::get('products/create', [ProductController::class, 'create'])->name('products.create');
    Route::post('products', [ProductController::class, 'store'])->name('products.store');
    Route::get('products/{product}', [ProductController::class, 'show'])->name('products.show');
    Route::get('products/{product}/edit', [ProductController::class, 'edit'])->name('products.edit');
    Route::put('products/{product}', [ProductController::class, 'update'])->name('products.update');
    Route::delete('products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');

    // Product Reviews (Admin)
    Route::get('product-reviews', [ProductReviewController::class, 'index'])->name('product-reviews.index');
    Route::delete('product-reviews/{product_review}', [ProductReviewController::class, 'destroy'])->name('product-reviews.destroy');

    // Seller Orders
    Route::get('orders', [OrderController::class, 'sellerIndex'])->name('seller.orders.index');
    Route::get('orders/{order}', [OrderController::class, 'show'])->name('seller.orders.show');
    Route::post('orders/{order}/status', [OrderController::class, 'updateStatus'])->name('seller.orders.status');
    Route::post('orders/{order}/paid', [OrderController::class, 'markPaid'])->name('seller.orders.paid');

    // Seller Transactions
    Route::get('transactions', [TransactionController::class, 'index'])->name('seller.transactions.index');
    Route::get('transactions/{transaction}', [TransactionController::class, 'show'])->name('seller.transactions.show');
    Route::post('transactions/{transaction}/paid', [TransactionController::class, 'markPaid'])->name('seller.transactions.paid');
    Route::post('transactions/{transaction}/refund', [TransactionController::class, 'refund'])->name('seller.transactions.refund');

    // Payment Methods (Admin)
    Route::get('payment-methods', [PaymentMethodController::class, 'index'])->name('payment-methods.index');
    Route::post('payment-methods', [PaymentMethodController::class, 'store'])->name('payment-methods.store');
    Route::put('payment-methods/{paymentMethod}', [PaymentMethodController::class, 'update'])->name('payment-methods.update');
    Route::delete('payment-methods/{paymentMethod}', [PaymentMethodController::class, 'destroy'])->name('payment-methods.destroy');

    // Blogs
    Route::get('blogs', [BlogController::class, 'dashboardIndex'])->name('dashboard.blogs.index');
    Route::get('blogs/create', [BlogController::class, 'create'])->name('dashboard.blogs.create');
    Route::post('blogs', [BlogController::class, 'store'])->name('dashboard.blogs.store');
    Route::get('blogs/{blog}/edit', [BlogController::class, 'edit'])->name('dashboard.blogs.edit');
    Route::put('blogs/{blog}', [BlogController::class, 'update'])->name('dashboard.blogs.update');
    Route::delete('blogs/{blog}', [BlogController::class, 'destroy'])->name('dashboard.blogs.destroy');

    // Events
    Route::get('events', [EventController::class, 'dashboard'])->name('events.dashboard');
    Route::get('events/create', [EventController::class, 'create'])->name('events.create');
    Route::post('events', [EventController::class, 'store'])->name('events.store');
    Route::get('events/{event}/edit', [EventController::class, 'edit'])->name('events.edit');
    Route::put('events/{event}', [EventController::class, 'update'])->name('events.update');
    Route::delete('events/{event}', [EventController::class, 'destroy'])->name('events.destroy');

    // Reservations Management
    Route::prefix('reservations')->name('reservations.')->group(function () {
        Route::get('/', [\App\Http\Controllers\Admin\ReservationController::class, 'index'])->name('index');
        Route::get('/create', [\App\Http\Controllers\Admin\ReservationController::class, 'create'])->name('create');
        Route::post('/', [\App\Http\Controllers\Admin\ReservationController::class, 'store'])->name('store');
        Route::get('/{reservation}', [\App\Http\Controllers\Admin\ReservationController::class, 'show'])->name('show');
        Route::post('/{reservation}/confirm', [\App\Http\Controllers\Admin\ReservationController::class, 'confirm'])->name('confirm');
        Route::post('/{reservation}/cancel', [\App\Http\Controllers\Admin\ReservationController::class, 'cancel'])->name('cancel');
        Route::post('/{reservation}/complete', [\App\Http\Controllers\Admin\ReservationController::class, 'complete'])->name('complete');
        Route::post('/{reservation}/no-show', [\App\Http\Controllers\Admin\ReservationController::class, 'noShow'])->name('no-show');
        Route::post('/{reservation}/assign-table', [\App\Http\Controllers\Admin\ReservationController::class, 'assignTable'])->name('assign-table');
        Route::put('/{reservation}/notes', [\App\Http\Controllers\Admin\ReservationController::class, 'updateNotes'])->name('update-notes');

        // Settings
        Route::get('/settings/edit', [\App\Http\Controllers\Admin\ReservationSettingController::class, 'index'])->name('settings');
        Route::put('/settings', [\App\Http\Controllers\Admin\ReservationSettingController::class, 'update'])->name('settings.update');

        // Tables
        Route::get('/tables/manage', [\App\Http\Controllers\Admin\ReservationTableController::class, 'index'])->name('tables.index');
        Route::post('/tables', [\App\Http\Controllers\Admin\ReservationTableController::class, 'store'])->name('tables.store');
        Route::put('/tables/{table}', [\App\Http\Controllers\Admin\ReservationTableController::class, 'update'])->name('tables.update');
        Route::delete('/tables/{table}', [\App\Http\Controllers\Admin\ReservationTableController::class, 'destroy'])->name('tables.destroy');
        Route::post('/tables/{table}/toggle-status', [\App\Http\Controllers\Admin\ReservationTableController::class, 'toggleStatus'])->name('tables.toggle-status');

        // Blocked Dates
        Route::get('/blocked-dates/manage', [\App\Http\Controllers\Admin\ReservationBlockedDateController::class, 'index'])->name('blocked-dates.index');
        Route::post('/blocked-dates', [\App\Http\Controllers\Admin\ReservationBlockedDateController::class, 'store'])->name('blocked-dates.store');
        Route::put('/blocked-dates/{blockedDate}', [\App\Http\Controllers\Admin\ReservationBlockedDateController::class, 'update'])->name('blocked-dates.update');
        Route::delete('/blocked-dates/{blockedDate}', [\App\Http\Controllers\Admin\ReservationBlockedDateController::class, 'destroy'])->name('blocked-dates.destroy');
    });
});

// Legacy admin dashboard route - redirect to management dashboard for backward compatibility
Route::middleware(['auth', 'verified', 'role.management'])->prefix('dashboard')->group(function () {
    Route::get('/', function () {
        return redirect()->route('management.dashboard');
    })->name('dashboard');

    // Keep existing dashboard routes for backward compatibility
    // Categories (Product Categories)
    Route::get('categories', [CategoryController::class, 'index'])->name('categories.index');
    Route::get('categories/create', [CategoryController::class, 'create'])->name('categories.create');
    Route::post('categories', [CategoryController::class, 'store'])->name('categories.store');
    Route::get('categories/{category}/edit', [CategoryController::class, 'edit'])->name('categories.edit');
    Route::put('categories/{category}', [CategoryController::class, 'update'])->name('categories.update');
    Route::delete('categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');

    // Regions (Product Regions)
    Route::get('regions', [RegionController::class, 'index'])->name('regions.index');
    Route::get('regions/create', [RegionController::class, 'create'])->name('regions.create');
    Route::post('regions', [RegionController::class, 'store'])->name('regions.store');
    Route::get('regions/{region}/edit', [RegionController::class, 'edit'])->name('regions.edit');
    Route::put('regions/{region}', [RegionController::class, 'update'])->name('regions.update');
    Route::delete('regions/{region}', [RegionController::class, 'destroy'])->name('regions.destroy');

    // Editor Media Upload
    Route::post('editor/upload', [EditorMediaController::class, 'upload'])->name('editor.upload');
    Route::delete('editor/image', [EditorMediaController::class, 'destroy'])->name('editor.destroy');

    // Activities
    Route::get('activities', [ActivityController::class, 'index'])->name('activities.index');
    Route::get('activities/{activity}', [ActivityController::class, 'show'])->name('activities.show');

    // Notifications
    Route::get('notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('notifications/{notification}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('notifications/read-all', [NotificationController::class, 'markAllAsRead'])->name('notifications.read-all');
    Route::delete('notifications/{notification}', [NotificationController::class, 'destroy'])->name('notifications.destroy');

    // Moderation (Products)
    Route::get('moderation', [ModerationController::class, 'index'])->name('moderation.index');
    Route::post('moderation/products/{product}/approve', [ModerationController::class, 'approveProduct'])->name('moderation.products.approve');
    Route::post('moderation/products/{product}/reject', [ModerationController::class, 'rejectProduct'])->name('moderation.products.reject');
    Route::post('moderation/settings', [ModerationController::class, 'updateSettings'])->name('moderation.settings.update');

    // Order Discounts (Checkout Discounts by Order Number)
    Route::prefix('order-discounts')->name('order-discounts.')->group(function () {
        Route::get('/', [OrderDiscountController::class, 'index'])->name('index');
        Route::post('/', [OrderDiscountController::class, 'store'])->name('store');
        Route::put('/{orderDiscount}', [OrderDiscountController::class, 'update'])->name('update');
        Route::delete('/{orderDiscount}', [OrderDiscountController::class, 'destroy'])->name('destroy');
        Route::post('/toggle-visibility', [OrderDiscountController::class, 'toggleVisibility'])->name('toggle-visibility');
    });

    // Homepage Offers (Banner Section)
    Route::prefix('homepage-offers')->name('homepage-offers.')->group(function () {
        Route::get('/', [HomepageOfferController::class, 'index'])->name('index');
        Route::post('/', [HomepageOfferController::class, 'store'])->name('store');
        Route::put('/{homepageOffer}', [HomepageOfferController::class, 'update'])->name('update');
        Route::delete('/{homepageOffer}', [HomepageOfferController::class, 'destroy'])->name('destroy');
        Route::post('/{homepageOffer}/toggle', [HomepageOfferController::class, 'toggleStatus'])->name('toggle');
        Route::post('/reorder', [HomepageOfferController::class, 'reorder'])->name('reorder');
    });

    // Users
    Route::get('users', [UserController::class, 'index'])->name('users.index');
    Route::post('users', [UserController::class, 'store'])->name('users.store');
    Route::get('users/{user:id}', [UserController::class, 'show'])->name('users.show');
    Route::put('users/{user:id}', [UserController::class, 'update'])->name('users.update');
    Route::delete('users/{user:id}', [UserController::class, 'destroy'])->name('users.destroy');
    Route::post('users/{user:id}/ban', [UserController::class, 'ban'])->name('users.ban');
    Route::post('users/{user:id}/unban', [UserController::class, 'unban'])->name('users.unban');

    // Roles
    Route::get('roles', [RoleController::class, 'index'])->name('roles.index');
    Route::get('roles/create', [RoleController::class, 'create'])->name('roles.create');
    Route::post('roles', [RoleController::class, 'store'])->name('roles.store');
    Route::get('roles/{role}', [RoleController::class, 'show'])->name('roles.show');
    Route::get('roles/{role}/edit', [RoleController::class, 'edit'])->name('roles.edit');
    Route::put('roles/{role}', [RoleController::class, 'update'])->name('roles.update');
    Route::delete('roles/{role}', [RoleController::class, 'destroy'])->name('roles.destroy');
    Route::get('roles/{role}/permissions', [RoleController::class, 'permissions'])->name('roles.permissions');
    Route::put('roles/{role}/permissions', [RoleController::class, 'updatePermissions'])->name('roles.permissions.update');

    // Products (Seller)
    Route::get('products', [ProductController::class, 'index'])->name('products.index');
    Route::get('products/create', [ProductController::class, 'create'])->name('products.create');
    Route::post('products', [ProductController::class, 'store'])->name('products.store');
    Route::get('products/{product}', [ProductController::class, 'show'])->name('products.show');
    Route::get('products/{product}/edit', [ProductController::class, 'edit'])->name('products.edit');
    Route::put('products/{product}', [ProductController::class, 'update'])->name('products.update');
    Route::delete('products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');

    // Product Reviews (Admin)
    Route::get('product-reviews', [ProductReviewController::class, 'index'])->name('product-reviews.index');
    Route::delete('product-reviews/{product_review}', [ProductReviewController::class, 'destroy'])->name('product-reviews.destroy');

    // Seller Orders
    Route::get('orders', [OrderController::class, 'sellerIndex'])->name('seller.orders.index');
    Route::get('orders/{order}', [OrderController::class, 'show'])->name('seller.orders.show');
    Route::post('orders/{order}/status', [OrderController::class, 'updateStatus'])->name('seller.orders.status');
    Route::post('orders/{order}/paid', [OrderController::class, 'markPaid'])->name('seller.orders.paid');

    // Seller Transactions
    Route::get('transactions', [TransactionController::class, 'index'])->name('seller.transactions.index');
    Route::get('transactions/{transaction}', [TransactionController::class, 'show'])->name('seller.transactions.show');
    Route::post('transactions/{transaction}/paid', [TransactionController::class, 'markPaid'])->name('seller.transactions.paid');
    Route::post('transactions/{transaction}/refund', [TransactionController::class, 'refund'])->name('seller.transactions.refund');

    // Payment Methods (Admin)
    Route::get('payment-methods', [PaymentMethodController::class, 'index'])->name('payment-methods.index');
    Route::post('payment-methods', [PaymentMethodController::class, 'store'])->name('payment-methods.store');
    Route::put('payment-methods/{paymentMethod}', [PaymentMethodController::class, 'update'])->name('payment-methods.update');
    Route::delete('payment-methods/{paymentMethod}', [PaymentMethodController::class, 'destroy'])->name('payment-methods.destroy');

    // Blogs
    Route::get('blogs', [BlogController::class, 'dashboardIndex'])->name('dashboard.blogs.index');
    Route::get('blogs/create', [BlogController::class, 'create'])->name('dashboard.blogs.create');
    Route::post('blogs', [BlogController::class, 'store'])->name('dashboard.blogs.store');
    Route::get('blogs/{blog}/edit', [BlogController::class, 'edit'])->name('dashboard.blogs.edit');
    Route::put('blogs/{blog}', [BlogController::class, 'update'])->name('dashboard.blogs.update');
    Route::delete('blogs/{blog}', [BlogController::class, 'destroy'])->name('dashboard.blogs.destroy');

    // Events
    Route::get('events', [EventController::class, 'dashboard'])->name('dashboard.events.index');
    Route::get('events/create', [EventController::class, 'create'])->name('dashboard.events.create');
    Route::post('events', [EventController::class, 'store'])->name('dashboard.events.store');
    Route::get('events/{event}/edit', [EventController::class, 'edit'])->name('dashboard.events.edit');
    Route::put('events/{event}', [EventController::class, 'update'])->name('dashboard.events.update');
    Route::delete('events/{event}', [EventController::class, 'destroy'])->name('dashboard.events.destroy');

    // CMS Routes
    Route::prefix('cms')->name('cms.')->group(function () {
        // CMS Overview/Index
        Route::get('/', function () {
            return Inertia::render('dashboard/cms/index', [
                'stats' => [
                    'sections' => \App\Models\Cms\Section::count(),
                    'faqs' => \App\Models\Cms\Faq::count(),
                    'seoPages' => \App\Models\Cms\PageSeo::count(),
                ],
            ]);
        })->name('index');

        // Settings
        Route::get('settings', [SettingController::class, 'index'])->name('settings.index');
        Route::post('settings', [SettingController::class, 'update'])->name('settings.update');
        Route::post('settings/store', [SettingController::class, 'store'])->name('settings.store');
        Route::delete('settings/{setting}', [SettingController::class, 'destroy'])->name('settings.destroy');

        // Sections
        Route::get('sections', [SectionController::class, 'index'])->name('sections.index');
        Route::get('sections/create', [SectionController::class, 'create'])->name('sections.create');
        Route::post('sections', [SectionController::class, 'store'])->name('sections.store');
        Route::get('sections/{section}/edit', [SectionController::class, 'edit'])->name('sections.edit');
        Route::put('sections/{section}', [SectionController::class, 'update'])->name('sections.update');
        Route::delete('sections/{section}', [SectionController::class, 'destroy'])->name('sections.destroy');

        // FAQs
        Route::get('faqs', [FaqController::class, 'index'])->name('faqs.index');
        Route::get('faqs/create', [FaqController::class, 'create'])->name('faqs.create');
        Route::post('faqs', [FaqController::class, 'store'])->name('faqs.store');
        Route::get('faqs/{faq}/edit', [FaqController::class, 'edit'])->name('faqs.edit');
        Route::put('faqs/{faq}', [FaqController::class, 'update'])->name('faqs.update');
        Route::delete('faqs/{faq}', [FaqController::class, 'destroy'])->name('faqs.destroy');

        // Media Upload
        Route::post('media/upload', [CmsMediaController::class, 'upload'])->name('media.upload');
        Route::delete('media/delete', [CmsMediaController::class, 'destroy'])->name('media.delete');

        // SEO
        Route::get('seo', [SeoController::class, 'index'])->name('seo.index');
        Route::get('seo/{pageIdentifier}/edit', [SeoController::class, 'edit'])->name('seo.edit');
        Route::put('seo/{pageIdentifier}', [SeoController::class, 'update'])->name('seo.update');

        // Legal Pages
        Route::get('legal-pages', [LegalPageController::class, 'index'])->name('legal-pages.index');
        Route::get('legal-pages/{slug}/edit', [LegalPageController::class, 'edit'])->name('legal-pages.edit');
        Route::put('legal-pages/{slug}', [LegalPageController::class, 'update'])->name('legal-pages.update');
    });
});

// User Dashboard Routes (for 'user' role only)
Route::middleware(['auth', 'role.user'])->prefix('user')->group(function () {
    // Dashboard
    Route::get('/dashboard', [App\Http\Controllers\User\UserDashboardController::class, 'index'])->name('user.dashboard');

    // Profile
    Route::get('/profile', [App\Http\Controllers\User\UserProfileController::class, 'show'])->name('user.profile');
    Route::post('/profile', [App\Http\Controllers\User\UserProfileController::class, 'update'])->name('user.profile.update');
    Route::delete('/profile/avatar', [App\Http\Controllers\User\UserProfileController::class, 'deleteAvatar'])->name('user.profile.delete-avatar');

    // Orders
    Route::get('/orders', [App\Http\Controllers\User\UserOrderController::class, 'index'])->name('user.orders.index');
    Route::get('/orders/{order}', [App\Http\Controllers\User\UserOrderController::class, 'show'])->name('user.orders.show');
    Route::post('/orders/{order}/cancel', [OrderController::class, 'cancel'])->name('user.orders.cancel');

    // Wishlist (placeholder)
    Route::get('/wishlist', function () {
        return Inertia::render('user/wishlist/index');
    })->name('user.wishlist');

    // Addresses (placeholder)
    Route::get('/addresses', function () {
        return Inertia::render('user/addresses/index');
    })->name('user.addresses');

    // Payments (placeholder)
    Route::get('/payments', function () {
        return Inertia::render('user/payments/index');
    })->name('user.payments');

    // Notifications (placeholder)
    Route::get('/notifications', function () {
        return Inertia::render('user/notifications/index');
    })->name('user.notifications');

    // Notification Preferences
    Route::get('/notification-preferences', [App\Http\Controllers\NotificationSettingsController::class, 'userIndex'])
        ->name('user.notification-preferences');
    Route::put('/notification-preferences', [App\Http\Controllers\NotificationSettingsController::class, 'update'])
        ->name('user.notification-preferences.update');

    // Support/Tickets (placeholder)
    Route::get('/support', function () {
        return Inertia::render('user/support/index');
    })->name('user.support');

    // My Events (Event Bookings)
    Route::get('/events', function (\Illuminate\Http\Request $request) {
        /** @var \App\Models\User $user */
        $user = $request->user();
        $bookings = \App\Models\EventBooking::where('user_id', $user->id)
            ->with(['event' => function ($query) {
                $query->select('id', 'title', 'slug', 'event_date', 'start_time', 'end_time', 'location', 'venue')
                    ->with('media');
            }])
            ->latest()
            ->paginate(10);

        $bookings->through(function ($booking) {
            return [
                'id' => $booking->id,
                'booking_number' => $booking->booking_number,
                'status' => $booking->status,
                'status_label' => ucfirst($booking->status),
                'quantity' => $booking->quantity,
                'total_amount' => $booking->total_amount,
                'formatted_total' => 'KShs ' . number_format($booking->total_amount / 100, 2),
                'created_at' => $booking->created_at->toISOString(),
                'event' => [
                    'id' => $booking->event->id,
                    'title' => $booking->event->title,
                    'slug' => $booking->event->slug,
                    'event_date' => $booking->event->event_date instanceof \Carbon\Carbon
                        ? $booking->event->event_date->format('Y-m-d')
                        : $booking->event->event_date,
                    'start_time' => $booking->event->start_time instanceof \Carbon\Carbon
                        ? $booking->event->start_time->format('H:i:s')
                        : $booking->event->start_time,
                    'end_time' => $booking->event->end_time instanceof \Carbon\Carbon
                        ? $booking->event->end_time->format('H:i:s')
                        : $booking->event->end_time,
                    'location' => $booking->event->location,
                    'venue' => $booking->event->venue,
                    'featured_image_url' => $booking->event->featured_image_url,
                ],
            ];
        });

        return Inertia::render('user/events/index', [
            'bookings' => $bookings,
        ]);
    })->name('user.events');

    // My Reservations (Table Bookings)
    Route::get('/reservations', function (\Illuminate\Http\Request $request) {
        /** @var \App\Models\User $user */
        $user = $request->user();
        $reservations = \App\Models\TableReservation::where('user_id', $user->id)
            ->with(['table:id,name,location'])
            ->latest()
            ->paginate(10);

        $reservations->through(function ($reservation) {
            return [
                'id' => $reservation->id,
                'reservation_number' => $reservation->reservation_number ?? 'RES-' . str_pad($reservation->id, 6, '0', STR_PAD_LEFT),
                'status' => $reservation->status,
                'status_label' => ucfirst(str_replace('_', ' ', $reservation->status)),
                'guest_count' => $reservation->guest_count,
                'reservation_date' => $reservation->reservation_date instanceof \Carbon\Carbon
                    ? $reservation->reservation_date->format('Y-m-d')
                    : $reservation->reservation_date,
                'reservation_time' => $reservation->reservation_time instanceof \Carbon\Carbon
                    ? $reservation->reservation_time->format('H:i:s')
                    : $reservation->reservation_time,
                'occasion' => $reservation->occasion,
                'special_requests' => $reservation->special_requests,
                'table' => $reservation->table ? [
                    'id' => $reservation->table->id,
                    'name' => $reservation->table->name,
                    'location' => $reservation->table->location ?? 'Main Area',
                ] : null,
                'created_at' => $reservation->created_at->toISOString(),
            ];
        });

        return Inertia::render('user/reservations/index', [
            'reservations' => $reservations,
        ]);
    })->name('user.reservations');
});

// Cart Routes (public - supports guests via session)
Route::post('cart', [CartController::class, 'store'])->name('cart.store');
Route::post('cart/event', [CartController::class, 'addEvent'])->name('cart.add-event');
Route::get('cart/count', [CartController::class, 'count'])->name('cart.count');
Route::get('cart', [CartController::class, 'index'])->name('cart.index');
Route::put('cart/{cartItem}', [CartController::class, 'update'])->name('cart.update');
Route::delete('cart/{cartItem}', [CartController::class, 'destroy'])->name('cart.destroy');
Route::delete('cart', [CartController::class, 'clear'])->name('cart.clear');

// Wine Lounge Page (public)
Route::get('wine-lounge', function () {
    $reservationService = app(\App\Services\ReservationService::class);
    $settings = [
        'enabled' => \App\Models\ReservationSetting::isEnabled(),
        'captcha_enabled' => \App\Models\ReservationSetting::get('captcha_enabled', true),
        'recaptcha_site_key' => \App\Models\ReservationSetting::get('recaptcha_site_key', ''),
        'max_advance_days' => \App\Models\ReservationSetting::get('max_advance_days', 30),
    ];

    return Inertia::render('wine-lounge', [
        'reservationSettings' => $settings,
        'guestOptions' => $reservationService->getGuestOptions(),
        'occasionOptions' => $reservationService->getOccasionOptions(),
    ]);
})->name('wine-lounge');

// Table Reservation Routes (public)
Route::post('table-reservations', [TableReservationController::class, 'store'])->name('table-reservations.store');

// API: Get available reservation slots
Route::get('api/reservations/available-slots', function (Request $request) {
    $request->validate([
        'date' => 'required|date|after_or_equal:today',
        'guests' => 'required|integer|min:1|max:50',
    ]);

    $reservationService = app(\App\Services\ReservationService::class);
    $slots = $reservationService->getAvailableSlots($request->date, $request->guests);

    return response()->json([
        'slots' => $slots,
        'date' => $request->date,
        'guests' => $request->guests,
    ]);
})->name('api.reservations.available-slots');

// API: Get available reservation dates
Route::get('api/reservations/available-dates', function () {
    $reservationService = app(\App\Services\ReservationService::class);
    $dates = $reservationService->getAvailableDates();

    return response()->json(['dates' => $dates]);
})->name('api.reservations.available-dates');

// Event Routes (public)
Route::get('events', [EventController::class, 'index'])->name('events.index');
Route::get('events/{event:slug}', [EventController::class, 'show'])->name('events.show');

// Event Booking Routes (public)
Route::post('event-bookings', [EventBookingController::class, 'store'])->name('event-bookings.store');

// Blog Routes (public)
Route::get('blogs', [BlogController::class, 'index'])->name('blogs.index');
Route::get('blogs/{blog:slug}', [BlogController::class, 'show'])->name('blogs.show');

// Checkout (public - supports guests)
Route::get('checkout', [OrderController::class, 'showCheckout'])->name('checkout.show');
Route::get('checkout/calculate-shipping', [OrderController::class, 'calculateShipping'])->name('checkout.calculate-shipping');
Route::post('checkout', [OrderController::class, 'checkout'])->name('checkout');

// Pesapal Payment Routes (Web - for user redirect)
Route::get('pesapal/callback', [\App\Http\Controllers\PesapalController::class, 'callback'])->name('pesapal.callback');

// Pesapal API Routes (for IPN - matches your IPN URL structure)
Route::prefix('api/v1/payments/callback')->group(function () {
    Route::post('pesapal', [\App\Http\Controllers\PesapalController::class, 'ipn'])->name('pesapal.ipn');
    Route::get('pesapal', [\App\Http\Controllers\PesapalController::class, 'ipn'])->name('pesapal.ipn.get'); // Support GET too
    
    // M-Pesa STK Push Callback (public - called by Safaricom)
    Route::post('mpesa', [\App\Http\Controllers\MpesaController::class, 'stkCallback'])->name('mpesa.callback.stk');
});

// Checkout Pending Page (for M-Pesa Direct payment waiting screen)
Route::middleware(['auth'])->get('checkout/pending/{order}', [OrderController::class, 'pending'])->name('checkout.pending');

// Buyer Orders (authenticated users only)
Route::middleware(['auth'])->group(function () {
    Route::get('my-orders', [OrderController::class, 'index'])->name('orders.index');
    Route::get('my-orders/{order}', [OrderController::class, 'buyerShow'])->name('orders.show');
    Route::post('my-orders/{order}/cancel', [OrderController::class, 'cancel'])->name('orders.cancel');
});

// Static Pages
Route::get('/about', function () {
    return Inertia::render('about');
})->name('about');

Route::get('/faqs', function () {
    return Inertia::render('faqs');
})->name('faqs');

Route::get('/contact', function () {
    return Inertia::render('contact');
})->name('contact');

Route::post('/contact', function (Request $request) {
    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'email' => 'required|email|max:255',
        'phone' => 'nullable|string|max:20',
        'subject' => 'required|string|max:255',
        'message' => 'required|string|max:5000',
    ]);

    // TODO: Send email notification or save to database
    // For now, just return success
    // You can implement email sending using Laravel Mail here

    return back()->with('success', 'Thank you for your message! We will get back to you soon.');
})->name('contact.submit');

Route::get('/terms', function () {
    $page = \App\Models\Cms\Page::findBySlug('terms-and-conditions');
    return Inertia::render('legal-page', [
        'page' => $page ? [
            'title' => $page->title,
            'content' => $page->content,
            'is_active' => $page->is_active,
            'updated_at' => $page->updated_at?->format('F d, Y'),
        ] : null,
        'pageType' => 'terms',
    ]);
})->name('terms');

Route::get('/privacy', function () {
    $page = \App\Models\Cms\Page::findBySlug('privacy-policy');
    return Inertia::render('legal-page', [
        'page' => $page ? [
            'title' => $page->title,
            'content' => $page->content,
            'is_active' => $page->is_active,
            'updated_at' => $page->updated_at?->format('F d, Y'),
        ] : null,
        'pageType' => 'privacy',
    ]);
})->name('privacy');

Route::get('/refund', function () {
    $page = \App\Models\Cms\Page::findBySlug('returns-and-refunds');
    return Inertia::render('legal-page', [
        'page' => $page ? [
            'title' => $page->title,
            'content' => $page->content,
            'is_active' => $page->is_active,
            'updated_at' => $page->updated_at?->format('F d, Y'),
        ] : null,
        'pageType' => 'refund',
    ]);
})->name('refund');

Route::get('/delivery', function () {
    $page = \App\Models\Cms\Page::findBySlug('delivery-info');
    return Inertia::render('legal-page', [
        'page' => $page ? [
            'title' => $page->title,
            'content' => $page->content,
            'is_active' => $page->is_active,
            'updated_at' => $page->updated_at?->format('F d, Y'),
        ] : null,
        'pageType' => 'delivery',
    ]);
})->name('delivery');

// Public API: Get testimonials
Route::get('/api/testimonials', [TestimonialController::class, 'index'])->name('api.testimonials');

// API: Featured Categories
Route::get('/api/featured-categories', function () {
    $categories = \App\Models\Category::query()
        ->select('id', 'name', 'slug')
        ->where('is_featured', true)
        ->where('is_active', true)
        ->ordered()
        ->get();

    return response()->json($categories);
})->name('api.featured-categories');

require __DIR__.'/settings.php';
