<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\Region;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CategoryPageController extends Controller
{
    /**
     * Get common data for category pages
     */
    private function getCommonData(): array
    {
        $categories = cache()->remember('shop_categories', 600, function () {
            return Category::query()
                ->select('id', 'name', 'slug')
                ->active()
                ->ordered()
                ->get();
        });

        $regions = cache()->remember('shop_regions', 600, function () {
            return Region::query()
                ->select('id', 'name', 'slug')
                ->active()
                ->ordered()
                ->get();
        });

        $priceRange = [
            'min' => Product::visible()->inStock()->min('price') / 100,
            'max' => Product::visible()->inStock()->max('price') / 100,
        ];

        return [
            'categories' => $categories,
            'regions' => $regions,
            'priceRange' => $priceRange,
        ];
    }

    /**
     * Format products for display
     */
    private function formatProducts($products)
    {
        return $products->through(function ($product) {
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
    }

    /**
     * Build product query with filters
     */
    private function buildProductQuery(Request $request, ?string $categorySlug = null, ?array $categoryIds = null)
    {
        $query = Product::query()
            ->select([
                'id', 'user_id', 'region_id', 'name', 'slug', 'price', 'discount_type', 'discount_value',
                'stock_count', 'status', 'moderation_status', 'published_at', 'sales_count',
            ])
            ->with(['media', 'categories:id,name,slug', 'region:id,name,slug'])
            ->visible()
            ->inStock();

        // Filter by category slug
        if ($categorySlug) {
            $query->whereHas('categories', function ($q) use ($categorySlug) {
                $q->where('categories.slug', $categorySlug);
            });
        }

        // Filter by multiple category IDs
        if ($categoryIds) {
            $query->whereHas('categories', function ($q) use ($categoryIds) {
                $q->whereIn('categories.id', $categoryIds);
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

        return $query;
    }

    /**
     * Wines page
     */
    public function wines(Request $request): Response
    {
        $query = $this->buildProductQuery($request, 'wines');
        $products = $this->formatProducts($query->paginate(24)->appends($request->query()));

        return Inertia::render('categories/wines', array_merge($this->getCommonData(), [
            'products' => $products,
            'pageTitle' => 'Wines',
            'pageDescription' => 'Explore our premium collection of wines from around the world.',
            'filters' => $this->getFilters($request),
        ]));
    }

    /**
     * Spirits & Beers page
     */
    public function spiritsBeers(Request $request): Response
    {
        $query = $this->buildProductQuery($request, 'spirits-beers');
        $products = $this->formatProducts($query->paginate(24)->appends($request->query()));

        return Inertia::render('categories/spirits-beers', array_merge($this->getCommonData(), [
            'products' => $products,
            'pageTitle' => 'Spirits & Beers',
            'pageDescription' => 'Discover our selection of premium spirits and craft beers.',
            'filters' => $this->getFilters($request),
        ]));
    }

    /**
     * Mixers page
     */
    public function mixers(Request $request): Response
    {
        $query = $this->buildProductQuery($request, 'mixers');
        $products = $this->formatProducts($query->paginate(24)->appends($request->query()));

        return Inertia::render('categories/mixers', array_merge($this->getCommonData(), [
            'products' => $products,
            'pageTitle' => 'Mixers',
            'pageDescription' => 'Complete your cocktails with our premium mixers.',
            'filters' => $this->getFilters($request),
        ]));
    }

    /**
     * Gifting page
     */
    public function gifting(Request $request): Response
    {
        $query = $this->buildProductQuery($request, 'gifting');
        $products = $this->formatProducts($query->paginate(24)->appends($request->query()));

        return Inertia::render('categories/gifting', array_merge($this->getCommonData(), [
            'products' => $products,
            'pageTitle' => 'Gifting',
            'pageDescription' => 'Find the perfect wine gift for any occasion.',
            'filters' => $this->getFilters($request),
        ]));
    }

    /**
     * Tastings page
     */
    public function tastings(Request $request): Response
    {
        $query = $this->buildProductQuery($request, 'teatings');
        $products = $this->formatProducts($query->paginate(24)->appends($request->query()));

        return Inertia::render('categories/tastings', array_merge($this->getCommonData(), [
            'products' => $products,
            'pageTitle' => 'Wine Tastings',
            'pageDescription' => 'Experience our curated wine tasting selections.',
            'filters' => $this->getFilters($request),
        ]));
    }

    /**
     * Exclusive Offers page
     */
    public function exclusiveOffers(Request $request): Response
    {
        $query = $this->buildProductQuery($request, 'exclusive-offers');
        $products = $this->formatProducts($query->paginate(24)->appends($request->query()));

        return Inertia::render('categories/exclusive-offers', array_merge($this->getCommonData(), [
            'products' => $products,
            'pageTitle' => 'Exclusive Offers',
            'pageDescription' => 'Don\'t miss our exclusive deals and limited-time offers.',
            'filters' => $this->getFilters($request),
        ]));
    }

    /**
     * Red Wines page
     */
    public function reds(Request $request): Response
    {
        $query = $this->buildProductQuery($request, 'reds');
        $products = $this->formatProducts($query->paginate(24)->appends($request->query()));

        return Inertia::render('categories/reds', array_merge($this->getCommonData(), [
            'products' => $products,
            'pageTitle' => 'Red Wines',
            'pageDescription' => 'Explore our collection of rich and bold red wines.',
            'filters' => $this->getFilters($request),
        ]));
    }

    /**
     * White Wines page
     */
    public function whites(Request $request): Response
    {
        $query = $this->buildProductQuery($request, 'whites');
        $products = $this->formatProducts($query->paginate(24)->appends($request->query()));

        return Inertia::render('categories/whites', array_merge($this->getCommonData(), [
            'products' => $products,
            'pageTitle' => 'White Wines',
            'pageDescription' => 'Discover our refreshing selection of white wines.',
            'filters' => $this->getFilters($request),
        ]));
    }

    /**
     * Rosé Wines page
     */
    public function rose(Request $request): Response
    {
        $query = $this->buildProductQuery($request, 'rose');
        $products = $this->formatProducts($query->paginate(24)->appends($request->query()));

        return Inertia::render('categories/rose', array_merge($this->getCommonData(), [
            'products' => $products,
            'pageTitle' => 'Rosé Wines',
            'pageDescription' => 'Enjoy our elegant rosé wine selection.',
            'filters' => $this->getFilters($request),
        ]));
    }

    /**
     * Sweet Wines page
     */
    public function sweet(Request $request): Response
    {
        $query = $this->buildProductQuery($request, 'sweet');
        $products = $this->formatProducts($query->paginate(24)->appends($request->query()));

        return Inertia::render('categories/sweet', array_merge($this->getCommonData(), [
            'products' => $products,
            'pageTitle' => 'Sweet Wines',
            'pageDescription' => 'Indulge in our delightful sweet wine collection.',
            'filters' => $this->getFilters($request),
        ]));
    }

    /**
     * Wine Gifts page
     */
    public function wineGifts(Request $request): Response
    {
        $query = $this->buildProductQuery($request, 'wine-gifts');
        $products = $this->formatProducts($query->paginate(24)->appends($request->query()));

        return Inertia::render('categories/wine-gifts', array_merge($this->getCommonData(), [
            'products' => $products,
            'pageTitle' => 'Wine Gifts',
            'pageDescription' => 'Perfect wine gifts for every occasion.',
            'filters' => $this->getFilters($request),
        ]));
    }

    /**
     * Wholesale page
     */
    public function wholesale(Request $request): Response
    {
        $query = $this->buildProductQuery($request, 'wholesale');
        $products = $this->formatProducts($query->paginate(24)->appends($request->query()));

        return Inertia::render('categories/wholesale', array_merge($this->getCommonData(), [
            'products' => $products,
            'pageTitle' => 'Wholesale',
            'pageDescription' => 'Bulk orders and wholesale pricing for businesses.',
            'filters' => $this->getFilters($request),
        ]));
    }

    /**
     * Get filter values from request
     */
    private function getFilters(Request $request): array
    {
        return [
            'region' => $request->get('region', ''),
            'min_price' => $request->get('min_price', ''),
            'max_price' => $request->get('max_price', ''),
            'sort' => $request->get('sort', 'best_selling'),
        ];
    }
}
