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
use App\Http\Controllers\PublicController;
use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', [PublicController::class, 'home'])->name('home');

// Shop Page
Route::get('/shop', [PublicController::class, 'shop'])->name('shop');

// Dedicated Category Pages
Route::get('/wines', [CategoryPageController::class, 'wines'])->name('category.wines');
Route::get('/spirits-beers', [CategoryPageController::class, 'spiritsBeers'])->name('category.spirits-beers');
Route::get('/mixers', [CategoryPageController::class, 'mixers'])->name('category.mixers');
// Gift cards page is handled by GiftCardController at /gifting route below
Route::get('/tastings', [CategoryPageController::class, 'tastings'])->name('category.tastings');
Route::get('/exclusive-offers', [CategoryPageController::class, 'exclusiveOffers'])->name('category.exclusive-offers');
Route::get('/reds', [CategoryPageController::class, 'reds'])->name('category.reds');
Route::get('/whites', [CategoryPageController::class, 'whites'])->name('category.whites');
Route::get('/rose', [CategoryPageController::class, 'rose'])->name('category.rose');
Route::get('/sweet', [CategoryPageController::class, 'sweet'])->name('category.sweet');
Route::get('/wine-gifts', [CategoryPageController::class, 'wineGifts'])->name('category.wine-gifts');
Route::get('/wholesale', [CategoryPageController::class, 'wholesale'])->name('category.wholesale');

// Search Suggestions API
Route::get('/api/search-suggestions', [PublicController::class, 'searchSuggestions']);

// Delivery Options API
Route::get('/api/delivery-options', function (\Illuminate\Http\Request $request) {
    $orderTotal = (int) $request->get('order_total', 0);
    $itemCount = (int) $request->get('item_count', 1);

    return response()->json(\App\Models\DeliverySetting::getDeliveryOptions($orderTotal, $itemCount));
});

// Product Reviews (public - requires auth)
Route::post('/api/products/{productId}/reviews', [ProductReviewController::class, 'store'])
    ->name('products.reviews.store');

// Public Product Show Page
Route::get('/products/{product:slug}', [PublicController::class, 'productShow'])->name('products.show');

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

    // Delivery Settings
    Route::prefix('delivery-settings')->name('delivery-settings.')->group(function () {
        Route::get('/', [\App\Http\Controllers\Admin\DeliverySettingController::class, 'index'])->name('index');
        Route::put('/', [\App\Http\Controllers\Admin\DeliverySettingController::class, 'update'])->name('update');
    });

    // Gift Card Products (Catalog Management)
    Route::prefix('gift-cards/products')->name('gift-cards.products.')->group(function () {
        Route::get('/', [\App\Http\Controllers\Admin\GiftCardController::class, 'productsIndex'])->name('index');
        Route::get('/create', [\App\Http\Controllers\Admin\GiftCardController::class, 'productsCreate'])->name('create');
        Route::post('/', [\App\Http\Controllers\Admin\GiftCardController::class, 'productsStore'])->name('store');
        Route::get('/{giftCardProduct}', [\App\Http\Controllers\Admin\GiftCardController::class, 'productsShow'])->name('show');
        Route::get('/{giftCardProduct}/edit', [\App\Http\Controllers\Admin\GiftCardController::class, 'productsEdit'])->name('edit');
        Route::put('/{giftCardProduct}', [\App\Http\Controllers\Admin\GiftCardController::class, 'productsUpdate'])->name('update');
        Route::delete('/{giftCardProduct}', [\App\Http\Controllers\Admin\GiftCardController::class, 'productsDestroy'])->name('destroy');
    });

    // Gift Cards (Issued Cards Management)
    Route::prefix('gift-cards')->name('gift-cards.')->group(function () {
        Route::get('/', [\App\Http\Controllers\Admin\GiftCardController::class, 'index'])->name('index');
        Route::get('/{giftCard:id}', [\App\Http\Controllers\Admin\GiftCardController::class, 'show'])->name('show');
        Route::post('/{giftCard:id}/adjust', [\App\Http\Controllers\Admin\GiftCardController::class, 'adjust'])->name('adjust');
        Route::post('/{giftCard:id}/extend-expiry', [\App\Http\Controllers\Admin\GiftCardController::class, 'extendExpiry'])->name('extend-expiry');
        Route::post('/{giftCard:id}/cancel', [\App\Http\Controllers\Admin\GiftCardController::class, 'cancel'])->name('cancel');
        Route::post('/{giftCard:id}/resend-claim', [\App\Http\Controllers\Admin\GiftCardController::class, 'resendClaimEmail'])->name('resend-claim');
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

    // User Gift Cards
    Route::get('/gifting', [App\Http\Controllers\User\UserGiftCardController::class, 'index'])->name('user.gift-cards.index');
    Route::get('/gifting/{giftCard:id}', [App\Http\Controllers\User\UserGiftCardController::class, 'show'])->name('user.gift-cards.show');
    Route::post('/gifting/{giftCard:id}/resend-claim', [App\Http\Controllers\User\UserGiftCardController::class, 'resendClaimEmail'])->name('user.gift-cards.resend-claim');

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
        'slot_duration_minutes' => \App\Models\ReservationSetting::get('slot_duration_minutes', 120),
        'operating_hours' => \App\Models\ReservationSetting::getOperatingHours(),
        'contact_phones' => \App\Models\ReservationSetting::get('contact_phones', ''),
        'location_text' => \App\Models\ReservationSetting::get('location_text', ''),
        'notice_text' => \App\Models\ReservationSetting::get('notice_text', ''),
        'sidebar_content' => \App\Models\ReservationSetting::get('sidebar_content', ''),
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

// Gift Card Routes (public)
Route::get('gifting', [\App\Http\Controllers\GiftCardController::class, 'index'])->name('gift-cards.index');
Route::get('gifting/{giftCardProduct:slug}', [\App\Http\Controllers\GiftCardController::class, 'show'])->name('gift-cards.show');
Route::post('gifting/purchase', [\App\Http\Controllers\GiftCardController::class, 'purchase'])->name('gift-cards.purchase')->middleware('auth');
Route::delete('gifting/cart/{index}', [\App\Http\Controllers\GiftCardController::class, 'removeFromCart'])->name('gift-cards.cart.remove');
Route::get('claim-gift', [\App\Http\Controllers\GiftCardController::class, 'claim'])->name('gift-cards.claim');
Route::post('claim-gift', [\App\Http\Controllers\GiftCardController::class, 'processClaim'])->name('gift-cards.claim.process')->middleware('auth');
Route::get('api/gifting/available', [\App\Http\Controllers\GiftCardController::class, 'getAvailableForCheckout'])->name('api.gift-cards.available');
Route::post('api/gifting/apply', [\App\Http\Controllers\GiftCardController::class, 'apply'])->name('api.gift-cards.apply')->middleware('auth');
Route::post('api/gifting/remove', [\App\Http\Controllers\GiftCardController::class, 'remove'])->name('api.gift-cards.remove');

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
