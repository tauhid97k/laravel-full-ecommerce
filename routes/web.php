<?php

use App\Http\Controllers\ActivityController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\EditorMediaController;
use App\Http\Controllers\ModerationController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProductReviewController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\PaymentMethodController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    // Best sellers for carousel
    $bestSellers = \App\Models\Product::query()
        ->select([
            'id', 'user_id', 'name', 'slug', 'price', 'discount_type', 'discount_value',
            'stock_count', 'status', 'moderation_status', 'published_at', 'sales_count',
        ])
        ->with(['media', 'categories:id,name,slug'])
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
            'id', 'user_id', 'name', 'slug', 'price', 'discount_type', 'discount_value',
            'stock_count', 'status', 'moderation_status', 'published_at', 'sales_count',
        ])
        ->with(['media', 'categories:id,name,slug'])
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

    return Inertia::render('home', [
        'canRegister' => Features::enabled(Features::registration()),
        'bestSellers' => $bestSellers,
        'products' => $products,
        'categories' => $categories,
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->prefix('dashboard')->group(function () {
    Route::get('/', function () {
        return Inertia::render('dashboard/index');
    })->name('dashboard');

    // Categories (Product Categories)
    Route::get('categories', [CategoryController::class, 'index'])->name('categories.index');
    Route::get('categories/create', [CategoryController::class, 'create'])->name('categories.create');
    Route::post('categories', [CategoryController::class, 'store'])->name('categories.store');
    Route::get('categories/{category}/edit', [CategoryController::class, 'edit'])->name('categories.edit');
    Route::put('categories/{category}', [CategoryController::class, 'update'])->name('categories.update');
    Route::delete('categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');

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
});

// Cart Routes (public - supports guests via session)
Route::post('cart', [CartController::class, 'store'])->name('cart.store');
Route::get('cart/count', [CartController::class, 'count'])->name('cart.count');
Route::get('cart', [CartController::class, 'index'])->name('cart.index');

// Cart Routes (authenticated users)
Route::middleware(['auth'])->group(function () {
    Route::put('cart/{cartItem}', [CartController::class, 'update'])->name('cart.update');
    Route::delete('cart/{cartItem}', [CartController::class, 'destroy'])->name('cart.destroy');
    Route::delete('cart', [CartController::class, 'clear'])->name('cart.clear');

    // Checkout
    Route::post('checkout', [OrderController::class, 'checkout'])->name('checkout');

    // Buyer Orders
    Route::get('my-orders', [OrderController::class, 'index'])->name('orders.index');
    Route::get('my-orders/{order}', [OrderController::class, 'buyerShow'])->name('orders.show');
    Route::post('my-orders/{order}/cancel', [OrderController::class, 'cancel'])->name('orders.cancel');
});

require __DIR__.'/settings.php';
