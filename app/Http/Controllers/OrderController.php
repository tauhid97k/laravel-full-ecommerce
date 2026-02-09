<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\Role as RoleEnum;
use App\Http\Requests\Order\CheckoutRequest;
use App\Http\Requests\Order\UpdateOrderStatusRequest;
use App\Enums\TransactionStatus;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\PaymentMethod;
use App\Models\Transaction;
use App\Models\User;
use App\Models\OrderDiscount;
use App\Models\HomepageOffer;
use App\Notifications\NewOrderPlaced;
use App\Notifications\OrderConfirmation;
use App\Notifications\OrderStatusUpdated;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;
use Spatie\Permission\Models\Role;
use App\Services\PesapalService;

class OrderController extends Controller
{
    /**
     * Display buyer's orders.
     */
    public function index(Request $request): InertiaResponse
    {
        $user = $request->user();

        $orders = Order::query()
            ->select([
                'id', 'order_number', 'seller_id', 'subtotal', 'shipping_cost', 'total',
                'status', 'payment_status', 'payment_method', 'created_at'
            ])
            ->with(['seller:id,name', 'items:id,order_id,product_name,quantity,unit_price,total'])
            ->where('user_id', $user->id)
            ->when($request->filled('status'), function ($query) use ($request) {
                $query->where('status', $request->get('status'));
            })
            ->latest()
            ->paginate($request->get('per_page', 10))
            ->withQueryString();

        // Transform with computed attributes
        $orders->through(function ($order) {
            $order->subtotal_in_taka = $order->subtotal_in_taka;
            $order->total_in_taka = $order->total_in_taka;
            $order->formatted_total = $order->formatted_total;
            $order->status_label = $order->status_label;
            $order->payment_status_label = $order->payment_status_label;
            return $order;
        });

        return Inertia::render('orders/index', [
            'orders' => $orders,
            'filters' => [
                'status' => $request->get('status', ''),
            ],
            'statuses' => collect(OrderStatus::cases())->map(fn($s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ]),
        ]);
    }

    /**
     * Display seller's orders (dashboard).
     */
    public function sellerIndex(Request $request): InertiaResponse
    {
        $user = $request->user();

        $orders = Order::query()
            ->select([
                'id', 'order_number', 'user_id', 'subtotal', 'shipping_cost', 'total',
                'status', 'payment_status', 'payment_method', 'shipping_name', 'shipping_phone',
                'shipping_city', 'tracking_number', 'created_at'
            ])
            ->with(['buyer:id,name,email', 'items:id,order_id,product_id,product_name,quantity,unit_price,total'])
            // Only filter by seller_id for non-admin users
            ->when(!$user->hasRole(['ADMIN', 'SUPER']), function ($query) use ($user) {
                $query->where('seller_id', $user->id);
            })
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->get('search');
                $query->where(function ($q) use ($search) {
                    $q->where('order_number', 'like', "%{$search}%")
                      ->orWhere('shipping_name', 'like', "%{$search}%")
                      ->orWhere('shipping_phone', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('status'), function ($query) use ($request) {
                $query->where('status', $request->get('status'));
            })
            ->when($request->filled('payment'), function ($query) use ($request) {
                $query->where('payment_status', $request->get('payment'));
            })
            ->latest()
            ->paginate($request->get('per_page', 25))
            ->withQueryString();

        // Transform with computed attributes
        $orders->through(function ($order) {
            $order->subtotal_in_taka = $order->subtotal_in_taka;
            $order->shipping_cost_in_taka = $order->shipping_cost_in_taka;
            $order->total_in_taka = $order->total_in_taka;
            $order->formatted_total = $order->formatted_total;
            $order->status_label = $order->status_label;
            $order->payment_status_label = $order->payment_status_label;
            $order->total_items = $order->total_items;
            return $order;
        });

        // Get counts for tabs
        $isAdmin = $user->hasRole(['ADMIN', 'SUPER']);
        $counts = [
            'all' => $isAdmin ? Order::count() : Order::where('seller_id', $user->id)->count(),
            'pending' => $isAdmin ? Order::pending()->count() : Order::where('seller_id', $user->id)->pending()->count(),
            'confirmed' => $isAdmin ? Order::confirmed()->count() : Order::where('seller_id', $user->id)->confirmed()->count(),
            'processing' => $isAdmin ? Order::processing()->count() : Order::where('seller_id', $user->id)->processing()->count(),
            'shipped' => $isAdmin ? Order::shipped()->count() : Order::where('seller_id', $user->id)->shipped()->count(),
            'delivered' => $isAdmin ? Order::delivered()->count() : Order::where('seller_id', $user->id)->delivered()->count(),
            'cancelled' => $isAdmin ? Order::cancelled()->count() : Order::where('seller_id', $user->id)->cancelled()->count(),
        ];

        return Inertia::render('dashboard/orders/index', [
            'orders' => $orders,
            'counts' => $counts,
            'filters' => [
                'search' => $request->get('search', ''),
                'status' => $request->get('status', ''),
                'payment' => $request->get('payment', ''),
            ],
            'statuses' => collect(OrderStatus::cases())->map(fn($s) => [
                'value' => $s->value,
                'label' => $s->label(),
                'color' => $s->color(),
            ]),
            'paymentStatuses' => collect(PaymentStatus::cases())->map(fn($s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ]),
        ]);
    }

    /**
     * Display order details for seller/admin.
     */
    public function show(Request $request, Order $order): InertiaResponse
    {
        $user = $request->user();

        // Allow admins to view any order, sellers can only view their own
        if (!$user->hasRole(['ADMIN', 'SUPER']) && $order->seller_id !== $user->id) {
            abort(403);
        }

        $order->load([
            'buyer:id,name,email',
            'items.product:id,slug,name',
            'items.product.media',
        ]);

        // Add computed attributes
        $order->subtotal_in_taka = $order->subtotal_in_taka;
        $order->shipping_cost_in_taka = $order->shipping_cost_in_taka;
        $order->total_in_taka = $order->total_in_taka;
        $order->formatted_subtotal = $order->formatted_subtotal;
        $order->formatted_shipping_cost = $order->formatted_shipping_cost;
        $order->formatted_total = $order->formatted_total;
        $order->status_label = $order->status_label;
        $order->payment_status_label = $order->payment_status_label;

        // Transform items
        $order->items->transform(function ($item) {
            $item->unit_price_in_taka = $item->unit_price_in_taka;
            $item->total_in_taka = $item->total_in_taka;
            $item->formatted_unit_price = $item->formatted_unit_price;
            $item->formatted_total = $item->formatted_total;
            if ($item->product) {
                $item->product->featured_image_url = $item->product->featured_image_url;
            }
            return $item;
        });

        return Inertia::render('dashboard/orders/show', [
            'order' => $order,
            'statuses' => collect(OrderStatus::cases())->map(fn($s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ]),
        ]);
    }

    /**
     * Display buyer's order details.
     */
    public function buyerShow(Request $request, Order $order): InertiaResponse
    {
        // Ensure user is the buyer
        if ($order->user_id !== $request->user()->id) {
            abort(403);
        }

        $order->load([
            'seller:id,name',
            'items.product:id,slug,name',
            'items.product.media',
        ]);

        // Add computed attributes
        $order->subtotal_in_taka = $order->subtotal_in_taka;
        $order->shipping_cost_in_taka = $order->shipping_cost_in_taka;
        $order->total_in_taka = $order->total_in_taka;
        $order->formatted_subtotal = $order->formatted_subtotal;
        $order->formatted_shipping_cost = $order->formatted_shipping_cost;
        $order->formatted_total = $order->formatted_total;
        $order->status_label = $order->status_label;
        $order->payment_status_label = $order->payment_status_label;

        // Transform items
        $order->items->transform(function ($item) {
            $item->unit_price_in_taka = $item->unit_price_in_taka;
            $item->total_in_taka = $item->total_in_taka;
            $item->formatted_unit_price = $item->formatted_unit_price;
            $item->formatted_total = $item->formatted_total;
            if ($item->product) {
                $item->product->featured_image_url = $item->product->featured_image_url;
            }
            return $item;
        });

        return Inertia::render('orders/show', [
            'order' => $order,
        ]);
    }

    /**
     * Calculate shipping charge based on address.
     */
    public function calculateShipping(Request $request): Response
    {
        $validated = $request->validate([
            'city' => ['required', 'string', 'max:100'],
            'area' => ['nullable', 'string', 'max:100'],
            'subtotal' => ['required', 'numeric', 'min:0'],
        ]);

        $subtotalInCents = (int)($validated['subtotal'] * 100);

        // Fixed shipping charge (300 KShs = 30000 cents)
        $charge = 30000;
        $chargeInKsh = $charge / 100;
        $isFree = $charge === 0;

        return response()->json([
            'charge' => $charge,
            'charge_in_ksh' => $chargeInKsh,
            'formatted_charge' => $isFree ? 'Free Shipping' : 'KShs ' . number_format($chargeInKsh, 2),
            'zone_name' => 'Standard Shipping',
            'is_free' => $isFree,
        ]);
    }

    /**
     * Show checkout page.
     */
    public function showCheckout(Request $request): InertiaResponse|RedirectResponse
    {
        $user = $request->user();

        // Get cart for user or guest
        if ($user) {
            $cart = Cart::where('user_id', $user->id)->first();
        } else {
            $sessionId = $request->session()->getId();
            $cart = Cart::where('session_id', $sessionId)->first();
        }

        if (!$cart || $cart->isEmpty()) {
            return redirect()->route('cart.index')->with('error', 'Your cart is empty.');
        }

        $cart->load([
            'items.product' => function ($query) {
                $query->select('id', 'user_id', 'name', 'slug', 'price', 'stock_count', 'status', 'moderation_status')
                    ->with(['media']);
            }
        ]);

        // Transform items with computed attributes (formatted in KShs)
        $items = $cart->items->map(function ($item) {
            $unitPriceInKsh = $item->unit_price / 100;
            $totalInKsh = $item->total / 100;

            return [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'quantity' => $item->quantity,
                'unit_price' => $item->unit_price,
                'unit_price_in_ksh' => $unitPriceInKsh,
                'formatted_unit_price' => 'KShs ' . number_format($unitPriceInKsh, 2),
                'total' => $item->total,
                'total_in_ksh' => $totalInKsh,
                'formatted_total' => 'KShs ' . number_format($totalInKsh, 2),
                'product' => $item->product ? [
                    'id' => $item->product->id,
                    'name' => $item->product->name,
                    'slug' => $item->product->slug,
                    'price' => $item->product->price,
                    'formatted_price' => 'KShs ' . number_format($item->product->price / 100, 2),
                    'stock_count' => $item->product->stock_count,
                    'featured_image_url' => $item->product->featured_image_url,
                ] : null,
            ];
        });

        // Calculate subtotal
        $subtotalInKsh = $cart->subtotal / 100;

        // Calculate shipping - check for free delivery threshold from HomepageOffer
        $defaultShipping = 30000; // 300 KShs in cents
        $freeDeliveryThreshold = HomepageOffer::getFreeDeliveryThreshold();

        if ($freeDeliveryThreshold && $subtotalInKsh >= $freeDeliveryThreshold) {
            $shippingCharge = 0;
            $shippingLabel = 'Free Delivery';
        } else {
            $shippingCharge = $defaultShipping;
            $shippingLabel = 'KShs ' . number_format($shippingCharge / 100, 2);
        }

        // Calculate order-based discount
        $discountData = null;
        $discountAmount = 0;
        $discountAmountInKsh = 0;

        if ($user) {
            // Get user's completed order count
            $completedOrderCount = Order::where('user_id', $user->id)
                ->whereNotIn('status', [OrderStatus::CANCELLED])
                ->count();

            // Next order number is current count + 1
            $nextOrderNumber = $completedOrderCount + 1;

            // Check if there's a discount from HomepageOffer
            $homepageDiscount = HomepageOffer::getDiscountForOrder($nextOrderNumber);

            if ($homepageDiscount) {
                $discountAmount = ($cart->subtotal * $homepageDiscount->discount_percent) / 100;
                $discountAmountInKsh = $discountAmount / 100;
                $discountData = [
                    'order_number' => $nextOrderNumber,
                    'percentage' => $homepageDiscount->discount_percent,
                    'title' => $homepageDiscount->main_text,
                    'amount' => $discountAmount,
                    'amount_in_ksh' => $discountAmountInKsh,
                    'formatted_amount' => 'KShs ' . number_format($discountAmountInKsh, 2),
                ];
            } else {
                // Fallback to OrderDiscount if no HomepageOffer discount
                $discount = OrderDiscount::getDiscountForOrderNumber($nextOrderNumber);

                if ($discount) {
                    $discountAmount = $discount->calculateDiscount($cart->subtotal);
                    $discountAmountInKsh = $discountAmount / 100;
                    $discountData = [
                        'order_number' => $nextOrderNumber,
                        'percentage' => $discount->discount_percentage,
                        'title' => $discount->title,
                        'amount' => $discountAmount,
                        'amount_in_ksh' => $discountAmountInKsh,
                        'formatted_amount' => 'KShs ' . number_format($discountAmountInKsh, 2),
                    ];
                }
            }
        }

        $totalInKsh = $subtotalInKsh + ($shippingCharge / 100) - $discountAmountInKsh;

        // Get payment methods
        $paymentMethods = PaymentMethod::active()->ordered()->get();

        return Inertia::render('checkout', [
            'cart' => [
                'items' => $items,
                'total_items' => $cart->total_items,
                'subtotal' => $cart->subtotal,
                'subtotal_in_ksh' => $subtotalInKsh,
                'formatted_subtotal' => 'KShs ' . number_format($subtotalInKsh, 2),
                'shipping_charge' => $shippingCharge, // In cents
                'shipping_label' => $shippingLabel,
                'discount' => $discountData,
                'total' => $totalInKsh * 100, // In cents
                'total_in_ksh' => $totalInKsh,
                'formatted_total' => 'KShs ' . number_format($totalInKsh, 2),
            ],
            'paymentMethods' => $paymentMethods,
            'user' => $user ? [
                'name' => $user->name,
                'email' => $user->email,
            ] : null,
            'isGuest' => !$user,
        ]);
    }

    /**
     * Checkout - create orders from cart.
     * Handles both authenticated users and guests.
     * Auto-creates account for guests if they don't exist.
     */
    public function checkout(CheckoutRequest $request): Response|RedirectResponse
    {
        // Log all incoming request data for debugging
        Log::info('Checkout request received', [
            'all_data' => $request->all(),
            'has_terms_accepted' => $request->has('terms_accepted'),
            'terms_accepted_value' => $request->input('terms_accepted'),
            'has_age_confirmed' => $request->has('age_confirmed'),
            'age_confirmed_value' => $request->input('age_confirmed'),
        ]);

        $user = $request->user();
        $validated = $request->validated();

        // Get cart for user or guest
        if ($user) {
            $cart = Cart::where('user_id', $user->id)->first();
        } else {
            $sessionId = $request->session()->getId();
            $cart = Cart::where('session_id', $sessionId)->first();
        }

        if (!$cart || $cart->isEmpty()) {
            return back()->with('error', 'Your cart is empty.');
        }

        // Handle guest checkout - check if user exists or create account
        if (!$user) {
            $email = $validated['email'];

            // Check if user exists with this email
            $existingUser = User::where('email', $email)->first();

            if ($existingUser) {
                // User exists - log them in
                Auth::login($existingUser);
                $user = $existingUser;

                // Merge guest cart into user cart
                if ($cart->session_id) {
                    $userCart = Cart::firstOrCreate(['user_id' => $user->id]);
                    if ($userCart->id !== $cart->id) {
                        $userCart->mergeFrom($cart);
                        $cart = $userCart;
                    }
                }
            } else {
                // Create new account automatically
                $fullName = trim(($validated['first_name'] ?? '') . ' ' . ($validated['last_name'] ?? ''));
                $password = Str::random(12); // Generate random password

                $user = User::create([
                    'name' => $fullName ?: $validated['email'],
                    'email' => $email,
                    'password' => Hash::make($password),
                    'email_verified_at' => now(), // Auto-verify for guest checkout
                ]);

                // Assign USER role to the new user
                try {
                    $user->assignRole(RoleEnum::USER->value);
                } catch (\Exception $e) {
                    // Roles might not be set up, log and continue
                    Log::warning('Failed to assign USER role during guest checkout', [
                        'user_id' => $user->id,
                        'error' => $e->getMessage(),
                    ]);
                }

                // Log in the new user
                Auth::login($user);

                // Transfer guest cart to user
                if ($cart->session_id) {
                    $cart->update([
                        'user_id' => $user->id,
                        'session_id' => null,
                    ]);
                }
            }
        }

        // Load cart items with products
        $cart->load(['items.product.user']);

        // Validate all products are still available
        foreach ($cart->items as $item) {
            if (!$item->product || !$item->product->isVisible()) {
                $productName = $item->product?->name ?? 'Unknown';
                return back()->with('error', "Product '{$productName}' is no longer available.");
            }
            if ($item->quantity > $item->product->stock_count) {
                return back()->with('error', "Product '{$item->product->name}' only has {$item->product->stock_count} in stock.");
            }
        }

        // Group items by seller
        $itemsBySeller = $cart->items->groupBy('product.user_id');

        DB::beginTransaction();

        try {
            $orderNumbers = [];
            $pesapalRedirectUrl = null;
            $firstOrderNumber = null;
            $isPesapalPayment = ($validated['payment_method'] === 'pesapal' || $validated['payment_method'] === 'mpesa');

            Log::info('Starting checkout process', [
                'payment_method' => $validated['payment_method'],
                'is_pesapal_payment' => $isPesapalPayment,
                'sellers_count' => $itemsBySeller->count(),
            ]);

            foreach ($itemsBySeller as $sellerId => $items) {
                // Calculate totals for this seller's items
                $subtotal = $items->sum(fn($item) => $item->quantity * $item->product->price);

                // Calculate shipping cost based on selected shipping method
                $shippingMethod = $validated['shipping_method'] ?? 'countrywide';
                $city = $validated['city'] ?? '';
                $area = $validated['state'] ?? null;
                $shippingCost = 0;

                // Store pickup is always free
                if ($shippingMethod === 'store_pickup') {
                    $shippingCost = 0;
                }
                // Flat rate delivery
                elseif ($shippingMethod === 'flat_rate') {
                    // Flat rate eligible areas in Nairobi
                    $flatRateAreas = [
                        'westlands', 'nairobi cbd', 'kileleshwa', 'lavington', 'karen', 'parklands',
                        'kiambu rd', 'gigiri', 'ruaka', 'kitisuru', 'lower kabete', 'muthaiga',
                        'ngara', 'upperhill', 'city stadium', 'knh', 'south b', 'south c',
                        'nyayo stadium', 'waiyaki way', 'runda', 'industrial area', 'thika rd'
                    ];

                    $cityLower = strtolower($city);
                    $areaLower = strtolower($area ?? '');

                    // Check if in Nairobi and eligible area
                    $isEligible = false;
                    if (str_contains($cityLower, 'nairobi')) {
                        $isEligible = collect($flatRateAreas)->contains(function ($eligibleArea) use ($areaLower) {
                            return str_contains($areaLower, $eligibleArea) || str_contains($eligibleArea, $areaLower);
                        });
                    }

                    if ($isEligible) {
                        // Free shipping for orders >= 6000, otherwise 300
                        $shippingCost = $subtotal >= 600000 ? 0 : 30000; // 300 in cents
                    } else {
                        // Not eligible for flat rate, use standard shipping
                        $shippingCost = 30000; // Default to 300
                    }
                }
                // Countrywide delivery - fixed rate
                else {
                    $shippingCost = 99900; // Default countrywide charge: 999 in cents
                }

                // Check for free delivery from HomepageOffer
                $freeDeliveryThreshold = HomepageOffer::getFreeDeliveryThreshold();
                if ($freeDeliveryThreshold && ($subtotal / 100) >= $freeDeliveryThreshold) {
                    $shippingCost = 0;
                }

                // Calculate order-based discount
                $discountAmount = 0;
                $completedOrderCount = Order::where('user_id', $user->id)
                    ->whereNotIn('status', [OrderStatus::CANCELLED])
                    ->count();
                $nextOrderNumber = $completedOrderCount + 1;

                // Check HomepageOffer discount first
                $homepageDiscount = HomepageOffer::getDiscountForOrder($nextOrderNumber);
                if ($homepageDiscount) {
                    $discountAmount = ($subtotal * $homepageDiscount->discount_percent) / 100;
                } else {
                    // Fallback to OrderDiscount
                    $discount = OrderDiscount::getDiscountForOrderNumber($nextOrderNumber);
                    if ($discount) {
                        $discountAmount = $discount->calculateDiscount($subtotal);
                    }
                }

                $total = $subtotal + $shippingCost - $discountAmount;
                $totalInKsh = $total / 100; // Convert to KShs

                // Create order
                $order = Order::create([
                    'user_id' => $user->id,
                    'seller_id' => $sellerId,
                    'subtotal' => $subtotal,
                    'shipping_cost' => $shippingCost,
                    'discount_amount' => $discountAmount,
                    'total' => $total,
                    'status' => OrderStatus::PENDING,
                    'payment_status' => PaymentStatus::UNPAID,
                    'payment_method' => $validated['payment_method'],
                    'shipping_name' => trim(($validated['first_name'] ?? '') . ' ' . ($validated['last_name'] ?? '')),
                    'shipping_phone' => $validated['phone'],
                    'shipping_email' => $validated['email'] ?? null,
                    'shipping_address' => trim(($validated['house_number'] ?? '') . ' ' . ($validated['apartment'] ?? '')),
                    'shipping_city' => $validated['city'],
                    'shipping_area' => $validated['state'] ?? null,
                    'shipping_postal_code' => $validated['postcode'] ?? null,
                    'buyer_notes' => $validated['order_notes'] ?? null,
                ]);

                // Create order items and decrement stock
                foreach ($items as $cartItem) {
                    OrderItem::create([
                        'order_id' => $order->id,
                        'product_id' => $cartItem->product_id,
                        'product_name' => $cartItem->product->name,
                        'product_sku' => $cartItem->product->sku,
                        'quantity' => $cartItem->quantity,
                        'unit_price' => $cartItem->product->price,
                        'total' => $cartItem->quantity * $cartItem->product->price,
                    ]);

                    // Decrement stock
                    $cartItem->product->decrementStock($cartItem->quantity);
                }

                // Get payment method
                $paymentMethod = PaymentMethod::where('slug', $validated['payment_method'])->first();

                // Create transaction for this order
                $transaction = Transaction::create([
                    'transactionable_type' => Order::class,
                    'transactionable_id' => $order->id,
                    'payer_id' => $user->id,
                    'payee_id' => $sellerId,
                    'payment_method_id' => $paymentMethod?->id,
                    'amount' => $total,
                    'currency' => 'KES', // Kenya Shillings
                    'status' => TransactionStatus::PENDING,
                ]);

                // Handle Pesapal and M-Pesa payments (M-Pesa goes through Pesapal)
                if ($validated['payment_method'] === 'pesapal' || $validated['payment_method'] === 'mpesa') {
                    Log::info('Pesapal payment detected', [
                        'payment_method' => $validated['payment_method'],
                        'order_number' => $order->order_number,
                        'has_consumer_key' => !empty(config('services.pesapal.consumer_key')),
                        'has_consumer_secret' => !empty(config('services.pesapal.consumer_secret')),
                    ]);

                    // Check if Pesapal credentials are configured
                    if (empty(config('services.pesapal.consumer_key')) || empty(config('services.pesapal.consumer_secret'))) {
                        Log::error('Pesapal: Credentials not configured');
                        throw new \Exception('Pesapal payment gateway is not configured. Please contact support.');
                    }

                    $pesapalService = app(PesapalService::class);

                    // Get access token first to verify credentials
                    Log::info('Pesapal: Attempting to get access token');
                    $accessToken = $pesapalService->getAccessToken();
                    if (!$accessToken) {
                        Log::error('Pesapal: Failed to get access token', [
                            'order_number' => $order->order_number,
                        ]);
                        throw new \Exception('Unable to connect to payment gateway. Please check your Pesapal credentials or try again later.');
                    }
                    Log::info('Pesapal: Access token obtained successfully');

                    // Register IPN if not already registered
                    $ipnId = $pesapalService->registerIPN(config('services.pesapal.ipn_url'));
                    if (!$ipnId) {
                        Log::warning('Pesapal: Failed to register IPN, continuing anyway', [
                            'order_number' => $order->order_number,
                        ]);
                        // Continue without IPN - it might already be registered
                    }

                    // Prepare customer data
                    // Map country name to ISO 2-letter code for Pesapal (max 3 chars)
                    $countryCode = 'KE'; // Default to Kenya
                    if (!empty($validated['country'])) {
                        $countryMap = [
                            'Kenya' => 'KE',
                            'Uganda' => 'UG',
                            'Tanzania' => 'TZ',
                            'Rwanda' => 'RW',
                        ];
                        $countryCode = $countryMap[$validated['country']] ?? 'KE';
                    }

                    $customerData = [
                        'email' => $validated['email'],
                        'phone' => $validated['phone'],
                        'country_code' => $countryCode,
                        'first_name' => $validated['first_name'],
                        'last_name' => $validated['last_name'],
                        'address' => trim(($validated['house_number'] ?? '') . ' ' . ($validated['apartment'] ?? '')),
                        'apartment' => $validated['apartment'] ?? '',
                        'city' => $validated['city'],
                        'state' => $validated['state'] ?? '',
                        'postcode' => $validated['postcode'] ?? '',
                    ];

                    // Prepare order data for Pesapal
                    $pesapalOrderData = $pesapalService->prepareOrderData(
                        $order->order_number,
                        $totalInKsh,
                        'KES',
                        "Order #{$order->order_number}",
                        config('services.pesapal.callback_url') . '?OrderMerchantReference=' . $order->order_number . '&OrderTrackingId=',
                        route('checkout.show'),
                        $ipnId ?? '',
                        $customerData
                    );

                    // Submit order to Pesapal
                    $pesapalRedirectUrl = $pesapalService->submitOrder($pesapalOrderData);

                    if ($pesapalRedirectUrl) {
                        // Store first order number for redirect
                        if (empty($firstOrderNumber)) {
                            $firstOrderNumber = $order->order_number;
                        }

                        Log::info('Pesapal: Order submitted successfully', [
                            'order_number' => $order->order_number,
                            'redirect_url' => $pesapalRedirectUrl,
                        ]);

                        // Don't clear cart yet - will be cleared after payment
                        // Don't commit yet - will commit after all orders are created
                        continue;
                    } else {
                        // Pesapal submission failed
                        Log::error('Pesapal: Failed to submit order', [
                            'order_number' => $order->order_number,
                            'order_data' => $pesapalOrderData,
                        ]);
                        throw new \Exception('Failed to initialize payment gateway. Please check your Pesapal configuration or try a different payment method.');
                    }
                }

                $orderNumbers[] = $order->order_number;
            }

            DB::commit();

            // Send notifications after successful commit
            // For Pesapal/M-Pesa, notifications will be sent after payment confirmation
            if (!$isPesapalPayment) {
                // Notify sellers about new orders
                foreach ($itemsBySeller as $sellerId => $items) {
                    $seller = User::find($sellerId);
                    if ($seller) {
                        $order = Order::where('seller_id', $sellerId)
                            ->whereIn('order_number', $orderNumbers)
                            ->first();
                        if ($order) {
                            $seller->notify(new NewOrderPlaced($order));
                        }
                    }
                }

                // Notify buyer about order confirmation
                $buyerOrder = Order::whereIn('order_number', $orderNumbers)->first();
                if ($buyerOrder) {
                    $buyerOrder->load('items');
                    $user->notify(new OrderConfirmation($buyerOrder));
                }
            }

            Log::info('Checkout completed', [
                'payment_method' => $validated['payment_method'],
                'is_pesapal_payment' => $isPesapalPayment,
                'has_pesapal_redirect' => !empty($pesapalRedirectUrl),
                'pesapal_redirect_url' => $pesapalRedirectUrl ?? 'NOT SET',
                'order_numbers' => $orderNumbers,
            ]);

            // If Pesapal or M-Pesa payment, redirect to Pesapal payment page
            if ($isPesapalPayment && !empty($pesapalRedirectUrl)) {
                Log::info('Redirecting to Pesapal', [
                    'redirect_url' => $pesapalRedirectUrl,
                    'is_inertia' => $request->header('X-Inertia'),
                ]);

                // For external redirects (Pesapal), use Inertia's location method
                // This properly handles external redirects for Inertia requests
                Log::info('Returning Inertia external redirect');
                return Inertia::location($pesapalRedirectUrl);
            }

            // If it's Pesapal payment but no redirect URL, something went wrong
            if ($isPesapalPayment && empty($pesapalRedirectUrl)) {
                Log::error('Pesapal payment selected but no redirect URL generated', [
                    'payment_method' => $validated['payment_method'],
                ]);
                return back()->with('error', 'Failed to initialize payment. Please try again or contact support.');
            }

            Log::info('No Pesapal redirect, proceeding with normal flow', [
                'payment_method' => $validated['payment_method'],
            ]);

            // Clear cart after order is created
            // For Pesapal/M-Pesa: cart will be cleared after payment confirmation via callback
            // For Card: clear cart now as order is created (card payment can be processed later)
            if ($validated['payment_method'] === 'card') {
                // For card payments, clear cart and mark order as pending payment
                // Admin can manually confirm payment later
                $cart->clear();
                Log::info('Card payment - cart cleared, order created with pending payment status');
            } else {
                // For Pesapal/M-Pesa, don't clear cart yet - will be cleared after payment confirmation
                // This prevents cart loss if user cancels payment
                Log::info('Pesapal/M-Pesa payment - cart kept until payment confirmation');
            }

            $message = count($orderNumbers) === 1
                ? "Order #{$orderNumbers[0]} placed successfully."
                : count($orderNumbers) . " orders placed successfully.";

            // For card payments, redirect to orders page with success message
            // For Pesapal/M-Pesa, redirect should have already happened above
            return redirect()
                ->route('orders.index')
                ->with('success', $message);

        } catch (\Exception $e) {
            DB::rollBack();
            report($e);
            Log::error('Checkout error', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            return back()->with('error', $e->getMessage() ?: 'There was a problem processing your order. Please try again.');
        }
    }

    /**
     * Update order status (seller/admin action).
     */
    public function updateStatus(UpdateOrderStatusRequest $request, Order $order): RedirectResponse
    {
        $user = $request->user();

        // Allow admins to update any order, sellers can only update their own
        if (!$user->hasRole(['ADMIN', 'SUPER']) && $order->seller_id !== $user->id) {
            abort(403);
        }

        $validated = $request->validated();
        $newStatus = OrderStatus::from($validated['status']);

        // Validate status transition
        $validTransition = match ($order->status) {
            OrderStatus::PENDING => in_array($newStatus, [OrderStatus::CONFIRMED, OrderStatus::CANCELLED]),
            OrderStatus::CONFIRMED => in_array($newStatus, [OrderStatus::PROCESSING, OrderStatus::CANCELLED]),
            OrderStatus::PROCESSING => $newStatus === OrderStatus::SHIPPED,
            OrderStatus::SHIPPED => $newStatus === OrderStatus::DELIVERED,
            default => false,
        };

        if (!$validTransition) {
            return back()->with('error', 'এই স্ট্যাটাস পরিবর্তন অনুমোদিত নয়।');
        }

        // Store previous status for notification
        $previousStatus = $order->status_label;

        // Handle specific status updates
        match ($newStatus) {
            OrderStatus::CONFIRMED => $order->confirm(),
            OrderStatus::PROCESSING => $order->markAsProcessing(),
            OrderStatus::SHIPPED => $order->markAsShipped(
                $validated['tracking_number'] ?? null,
                $validated['shipping_provider'] ?? null
            ),
            OrderStatus::DELIVERED => $order->markAsDelivered(),
            OrderStatus::CANCELLED => $order->cancel($validated['seller_notes'] ?? null),
            default => null,
        };

        // Update seller notes if provided
        if (!empty($validated['seller_notes']) && $newStatus !== OrderStatus::CANCELLED) {
            $order->update(['seller_notes' => $validated['seller_notes']]);
        }

        // Notify buyer about status update
        $buyer = $order->user;
        if ($buyer) {
            $buyer->notify(new OrderStatusUpdated($order, $previousStatus));
        }

        return back()->with('success', 'Order status updated.');
    }

    /**
     * Mark order as paid (seller/admin action).
     */
    public function markPaid(Request $request, Order $order): RedirectResponse
    {
        $user = $request->user();

        // Allow admins to mark any order as paid, sellers can only update their own
        if (!$user->hasRole(['ADMIN', 'SUPER']) && $order->seller_id !== $user->id) {
            abort(403);
        }

        $request->validate([
            'payment_note' => ['nullable', 'string', 'max:500'],
        ]);

        $order->markAsPaid(null, $request->payment_note);

        return back()->with('success', 'পেমেন্ট স্ট্যাটাস আপডেট হয়েছে।');
    }

    /**
     * Cancel order (buyer action - only if pending).
     */
    public function cancel(Request $request, Order $order): RedirectResponse
    {
        // Ensure user is the buyer
        if ($order->user_id !== $request->user()->id) {
            abort(403);
        }

        if (!$order->canBeCancelled()) {
            return back()->with('error', 'This order cannot be cancelled.');
        }

        $request->validate([
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        $order->cancel($request->reason);

        return back()->with('success', 'Order cancelled.');
    }
}


