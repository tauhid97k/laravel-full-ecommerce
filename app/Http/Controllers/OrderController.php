<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Helpers\PaginationHelper;
use App\Enums\Role as RoleEnum;
use App\Http\Requests\Order\CheckoutRequest;
use App\Http\Requests\Order\UpdateOrderStatusRequest;
use App\Enums\TransactionStatus;
use App\Models\Cart;
use App\Models\Product;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\PaymentMethod;
use App\Models\Transaction;
use App\Models\User;
use App\Models\OrderDiscount;
use App\Models\GiftCard;
use App\Models\GiftCardTransaction;
use App\Models\HomepageOffer;
use App\Notifications\NewGiftCardPurchased;
use App\Notifications\NewOrderPlaced;
use App\Notifications\OrderConfirmation;
use App\Notifications\OrderStatusUpdated;
use App\Services\MpesaService;
use Illuminate\Http\JsonResponse;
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
use App\Mail\GiftCardClaimMail;
use App\Mail\GiftCardPurchaseMail;
use Illuminate\Support\Facades\Mail;

class OrderController extends Controller
{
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
            ->paginate(PaginationHelper::getPerPage($request->get('per_page'), 10))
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
            ->paginate(PaginationHelper::getPerPage($request->get('per_page'), 25))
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

        // Get counts for tabs using single query to avoid N+1
        $isAdmin = $user->hasRole(['ADMIN', 'SUPER']);
        $baseQuery = $isAdmin ? Order::query() : Order::where('seller_id', $user->id);
        
        // Single query with groupBy to get all status counts at once
        $statusCounts = (clone $baseQuery)
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();
        
        $counts = [
            'all' => $baseQuery->count(),
            'pending' => $statusCounts[OrderStatus::PENDING->value] ?? 0,
            'confirmed' => $statusCounts[OrderStatus::CONFIRMED->value] ?? 0,
            'processing' => $statusCounts[OrderStatus::PROCESSING->value] ?? 0,
            'shipped' => $statusCounts[OrderStatus::SHIPPED->value] ?? 0,
            'delivered' => $statusCounts[OrderStatus::DELIVERED->value] ?? 0,
            'cancelled' => $statusCounts[OrderStatus::CANCELLED->value] ?? 0,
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

    public function calculateShipping(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'city' => ['required', 'string', 'max:100'],
            'area' => ['nullable', 'string', 'max:100'],
            'subtotal' => ['required', 'numeric', 'min:0'],
        ]);

        $subtotalInKsh = $validated['subtotal'];

        // Default shipping charge (300 KShs = 30000 cents)
        $charge = 30000;
        
        // Check for free delivery threshold
        $freeDeliveryThreshold = HomepageOffer::getFreeDeliveryThreshold();
        if ($freeDeliveryThreshold && $subtotalInKsh >= $freeDeliveryThreshold) {
            $charge = 0;
        }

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

    public function showCheckout(Request $request): InertiaResponse|RedirectResponse
    {
        $user = $request->user();

        if ($user) {
            $cart = Cart::where('user_id', $user->id)->first();
        } else {
            $sessionId = $request->session()->getId();
            $cart = Cart::where('session_id', $sessionId)->first();
        }

        // Get gift cards from session
        $cartGiftCards = session()->get('cart_gift_cards', []);
        $hasGiftCards = !empty($cartGiftCards);
        $hasCartItems = $cart && !$cart->isEmpty();

        // Check if cart is completely empty (no products AND no gift cards)
        if (!$hasCartItems && !$hasGiftCards) {
            return redirect()->route('cart.index')->with('error', 'Your cart is empty.');
        }

        $items = collect();
        $cartSubtotal = 0;
        $cartTotalItems = 0;

        if ($hasCartItems) {
            $cart->load([
                'items.product' => function ($query) {
                    $query->select('id', 'user_id', 'name', 'slug', 'price', 'discount_type', 'discount_value', 'stock_count', 'status', 'moderation_status')
                        ->with(['media']);
                }
            ]);

            // Transform items with computed attributes (formatted in KShs)
            $items = $cart->items->map(function ($item) {
                $effectivePrice = $item->effective_unit_price;
                $unitPriceInKsh = $effectivePrice / 100;
                $totalInKsh = $item->total / 100;

                return [
                    'id' => $item->id,
                    'product_id' => $item->product_id,
                    'quantity' => $item->quantity,
                    'unit_price' => $effectivePrice,
                    'unit_price_in_ksh' => $unitPriceInKsh,
                    'formatted_unit_price' => 'KShs ' . number_format($unitPriceInKsh, 2),
                    'total' => $item->total,
                    'total_in_ksh' => $totalInKsh,
                    'formatted_total' => 'KShs ' . number_format($totalInKsh, 2),
                    'type' => 'product',
                    'product' => $item->product ? [
                        'id' => $item->product->id,
                        'name' => $item->product->name,
                        'slug' => $item->product->slug,
                        'price' => $item->product->discounted_price,
                        'original_price' => $item->product->price,
                        'formatted_price' => 'KShs ' . number_format($item->product->discounted_price / 100, 2),
                        'formatted_original_price' => 'KShs ' . number_format($item->product->price / 100, 2),
                        'has_discount' => $item->product->hasDiscount(),
                        'discount_percentage' => $item->product->discount_percentage,
                        'stock_count' => $item->product->stock_count,
                        'featured_image_url' => $item->product->featured_image_url,
                    ] : null,
                ];
            });

            $cartSubtotal = $cart->subtotal;
            $cartTotalItems = $cart->total_items;
        }

        // Transform gift card items
        $giftCardItems = collect($cartGiftCards)->map(function ($item, $index) {
            $unitPriceInKsh = $item['amount'] / 100;
            $totalInKsh = ($item['amount'] * ($item['quantity'] ?? 1)) / 100;

            return [
                'id' => 'gc_' . $index,
                'gift_card_product_id' => $item['gift_card_product_id'],
                'quantity' => $item['quantity'] ?? 1,
                'unit_price' => $item['amount'],
                'unit_price_in_ksh' => $unitPriceInKsh,
                'formatted_unit_price' => 'KShs ' . number_format($unitPriceInKsh, 2),
                'total' => $item['amount'] * ($item['quantity'] ?? 1),
                'total_in_ksh' => $totalInKsh,
                'formatted_total' => 'KShs ' . number_format($totalInKsh, 2),
                'type' => 'gift_card',
                'name' => $item['name'],
                'formatted_amount' => $item['formatted_amount'],
                'is_gift' => $item['is_gift'] ?? false,
                'recipient_email' => $item['recipient_email'] ?? null,
                'gift_message' => $item['gift_message'] ?? null,
                'featured_image_url' => $item['featured_image_url'] ?? null,
                'product' => null,
            ];
        })->values();

        // Calculate gift card totals
        $giftCardSubtotal = $giftCardItems->sum('total');
        $giftCardTotalItems = $giftCardItems->sum('quantity');

        // Combined totals
        $combinedSubtotal = $cartSubtotal + $giftCardSubtotal;
        $combinedTotalItems = $cartTotalItems + $giftCardTotalItems;
        $subtotalInKsh = $combinedSubtotal / 100;

        // Calculate shipping options (matching checkout() logic)
        // Default to flat_rate (300 KShs) for preview, but show all options
        $shippingOptions = [
            'store_pickup' => [
                'charge' => 0,
                'label' => 'Store Pickup - Free',
                'description' => 'Pick up from our store',
            ],
            'flat_rate' => [
                'charge' => 30000, // 300 KShs
                'label' => 'Flat Rate Delivery',
                'description' => 'Nairobi and select areas (Free for orders above KShs 6,000)',
            ],
            'countrywide' => [
                'charge' => 99900, // 999 KShs
                'label' => 'Countrywide Delivery',
                'description' => 'Delivery anywhere in Kenya',
            ],
        ];

        // Check for free delivery threshold
        $freeDeliveryThreshold = HomepageOffer::getFreeDeliveryThreshold();
        if ($freeDeliveryThreshold && $subtotalInKsh >= $freeDeliveryThreshold) {
            // Override all shipping to free
            foreach ($shippingOptions as $key => $option) {
                $shippingOptions[$key]['charge'] = 0;
                $shippingOptions[$key]['label'] = $option['label'] . ' - Free';
            }
        }

        // Default preview uses flat_rate
        $shippingCharge = $shippingOptions['flat_rate']['charge'];
        $shippingLabel = $shippingOptions['flat_rate']['label'];

        // Calculate order-based discount using centralized method
        $discountResult = $user ? $this->calculateOrderDiscount($user, $cartSubtotal, true) : ['data' => null, 'amount' => 0];
        $discountData = $discountResult['data'];
        $discountAmount = $discountResult['amount'];
        $discountAmountInKsh = $discountAmount / 100;

        $totalInKsh = $subtotalInKsh + ($shippingCharge / 100) - $discountAmountInKsh;

        // Get payment methods
        $paymentMethods = PaymentMethod::active()->ordered()->get();

        // Get selected gift card from session
        $selectedGiftCard = null;
        $checkoutGiftCardId = session()->get('checkout_gift_card_id');
        if ($checkoutGiftCardId && $user) {
            $giftCard = GiftCard::find($checkoutGiftCardId);
            if ($giftCard && $giftCard->canBeUsedBy($user)) {
                $selectedGiftCard = $giftCard->formatForFrontend();
            } else {
                session()->forget('checkout_gift_card_id');
            }
        }

        return Inertia::render('checkout', [
            'cart' => [
                'items' => $items,
                'gift_card_items' => $giftCardItems,
                'total_items' => $combinedTotalItems,
                'subtotal' => $combinedSubtotal,
                'subtotal_in_ksh' => $subtotalInKsh,
                'formatted_subtotal' => 'KShs ' . number_format($subtotalInKsh, 2),
                'shipping_charge' => $shippingCharge, // In cents (default preview)
                'shipping_label' => $shippingLabel,
                'discount' => $discountData,
                'total' => $totalInKsh * 100, // In cents
                'total_in_ksh' => $totalInKsh,
                'formatted_total' => 'KShs ' . number_format($totalInKsh, 2),
            ],
            'shippingOptions' => $shippingOptions,
            'paymentMethods' => $paymentMethods,
            'selectedGiftCard' => $selectedGiftCard,
            'user' => $user ? [
                'name' => $user->name,
                'email' => $user->email,
            ] : null,
            'isGuest' => !$user,
        ]);
    }

    public function checkout(CheckoutRequest $request): Response|RedirectResponse|\Symfony\Component\HttpFoundation\Response
    {
        $user = $request->user();
        $validated = $request->validated();

        if ($user) {
            $cart = Cart::where('user_id', $user->id)->first();
        } else {
            $sessionId = $request->session()->getId();
            $cart = Cart::where('session_id', $sessionId)->first();
        }

        // Get gift cards from session
        $cartGiftCards = session()->get('cart_gift_cards', []);
        $hasGiftCards = !empty($cartGiftCards);
        $hasCartItems = $cart && !$cart->isEmpty();

        // Check if cart is completely empty (no products AND no gift cards)
        if (!$hasCartItems && !$hasGiftCards) {
            return back()->with('error', 'Your cart is empty.');
        }

        if (!$user) {
            $email = $validated['email'];

            $existingUser = User::where('email', $email)->first();

            if ($existingUser) {
                // SECURITY: Do NOT auto-login existing users - require proper authentication
                // This prevents anyone from placing orders under another user's account
                return back()->withErrors([
                    'email' => 'An account with this email already exists. Please login first to continue checkout.',
                ])->withInput();
            } else {
                $fullName = trim(($validated['first_name'] ?? '') . ' ' . ($validated['last_name'] ?? ''));
                $password = Str::random(12);

                $user = User::create([
                    'name' => $fullName ?: $validated['email'],
                    'email' => $email,
                    'password' => Hash::make($password),
                    'email_verified_at' => now(),
                ]);

                try {
                    $user->assignRole(RoleEnum::USER->value);
                } catch (\Exception $e) {
                    Log::warning('Failed to assign USER role during guest checkout', [
                        'user_id' => $user->id,
                        'error' => $e->getMessage(),
                    ]);
                }

                Auth::login($user);
                if ($cart && $cart->session_id) {
                    $cart->update([
                        'user_id' => $user->id,
                        'session_id' => null,
                    ]);
                }
            }
        }

        $items = collect();

        DB::beginTransaction();

        try {
            // IMPORTANT: Stock reservation MUST happen BEFORE order creation to prevent race conditions
            if ($hasCartItems) {
                $cart->load(['items.product.user']);

                // Validate products are still available
                foreach ($cart->items as $item) {
                    if (!$item->product || !$item->product->isVisible()) {
                        $productName = $item->product?->name ?? 'Unknown';
                        throw new \Exception("Product '{$productName}' is no longer available.");
                    }
                }
                $items = $cart->items;

                // RESERVE STOCK ATOMICALLY FIRST - before creating order
                // This uses lockForUpdate() internally and prevents race conditions
                $stockQuantities = [];
                foreach ($items as $cartItem) {
                    if ($cartItem->product_id) {
                        $stockQuantities[$cartItem->product_id] = ($stockQuantities[$cartItem->product_id] ?? 0) + $cartItem->quantity;
                    }
                }

                $failedProducts = Product::batchDecrementStock($stockQuantities);
                if (!empty($failedProducts)) {
                    $productName = reset($failedProducts);
                    throw new \Exception("Insufficient stock for '{$productName}'. Please try again.");
                }
            }

            $pesapalRedirectUrl = null;
            $mpesaPendingRedirect = null;
            $isPesapalPayment = $validated['payment_method'] === 'pesapal';
            $isMpesaDirect = $validated['payment_method'] === 'mpesa';

            Log::info('Starting checkout process', [
                'payment_method' => $validated['payment_method'],
                'is_pesapal_payment' => $isPesapalPayment,
                'is_mpesa_direct' => $isMpesaDirect,
            ]);

            // Calculate subtotal from cart items (using effective/discounted prices)
            $cartSubtotal = $items->sum(fn($item) => $item->quantity * $item->effective_unit_price);

            // Calculate gift card subtotal
            $giftCardSubtotal = collect($cartGiftCards)->sum(fn($gc) => ($gc['amount'] ?? 0) * ($gc['quantity'] ?? 1));

            $subtotal = $cartSubtotal + $giftCardSubtotal;
                $shippingMethod = $validated['shipping_method'] ?? 'countrywide';
                $city = $validated['city'] ?? '';
                $area = $validated['state'] ?? null;
                $shippingCost = 0;

                if ($shippingMethod === 'store_pickup') {
                    $shippingCost = 0;
                }
                elseif ($shippingMethod === 'flat_rate') {
                    $flatRateAreas = [
                        'westlands', 'nairobi cbd', 'kileleshwa', 'lavington', 'karen', 'parklands',
                        'kiambu rd', 'gigiri', 'ruaka', 'kitisuru', 'lower kabete', 'muthaiga',
                        'ngara', 'upperhill', 'city stadium', 'knh', 'south b', 'south c',
                        'nyayo stadium', 'waiyaki way', 'runda', 'industrial area', 'thika rd'
                    ];

                    $cityLower = strtolower($city);
                    $areaLower = strtolower($area ?? '');
                    $isEligible = false;
                    if (str_contains($cityLower, 'nairobi')) {
                        $isEligible = collect($flatRateAreas)->contains(function ($eligibleArea) use ($areaLower) {
                            return str_contains($areaLower, $eligibleArea) || str_contains($eligibleArea, $areaLower);
                        });
                    }

                    if ($isEligible) {
                        $shippingCost = $subtotal >= 600000 ? 0 : 30000;
                    } else {
                        $shippingCost = 30000;
                    }
                }
                else {
                    $shippingCost = 99900;
                }

                $freeDeliveryThreshold = HomepageOffer::getFreeDeliveryThreshold();
                if ($freeDeliveryThreshold && ($subtotal / 100) >= $freeDeliveryThreshold) {
                    $shippingCost = 0;
                }

                // Calculate discount using centralized method (only for cart items, not gift cards)
                $discountAmount = $this->calculateOrderDiscount($user, $cartSubtotal, false);

                $total = $subtotal + $shippingCost - $discountAmount;
                $totalInKsh = $total / 100; // Convert to KShs

                // Create single order (no seller_id for platform-owned products)
                $order = Order::create([
                    'user_id' => $user->id,
                    'seller_id' => null, // Platform owns all products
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

                // Create order items
                foreach ($items as $cartItem) {
                    $effectivePrice = $cartItem->effective_unit_price;
                    OrderItem::create([
                        'order_id' => $order->id,
                        'product_id' => $cartItem->product_id,
                        'product_name' => $cartItem->product->name,
                        'product_sku' => $cartItem->product->sku,
                        'quantity' => $cartItem->quantity,
                        'unit_price' => $effectivePrice,
                        'total' => $cartItem->quantity * $effectivePrice,
                    ]);
                }

                // Stock was already reserved atomically before order creation (see above)
                // This prevents race conditions where two concurrent checkouts could both succeed

                // Create gift cards from cart gift cards
                foreach ($cartGiftCards as $giftCardItem) {
                    $quantity = $giftCardItem['quantity'] ?? 1;
                    $isGift = $giftCardItem['is_gift'] ?? false;

                    for ($i = 0; $i < $quantity; $i++) {
                        // Generate unique code
                        $code = strtoupper(Str::random(4) . '-' . Str::random(4) . '-' . Str::random(4));

                        // Create gift card
                        $giftCard = GiftCard::create([
                            'code' => $code,
                            'name' => $giftCardItem['name'],
                            'original_amount' => $giftCardItem['amount'],
                            'balance' => $giftCardItem['amount'],
                            'currency' => 'KES',
                            'status' => $isGift ? 'active' : 'claimed',
                            'purchaser_user_id' => $user->id,
                            'recipient_email' => $isGift ? ($giftCardItem['recipient_email'] ?? null) : null,
                            'recipient_user_id' => $isGift ? null : $user->id,
                            'claim_token' => $isGift ? Str::random(64) : null,
                            'claimed_at' => $isGift ? null : now(),
                            'gift_message' => $giftCardItem['gift_message'] ?? null,
                            'is_gift' => $isGift,
                            'activated_at' => now(),
                            'expires_at' => now()->addYear(),
                        ]);

                        // Create initial transaction (issue)
                        GiftCardTransaction::create([
                            'gift_card_id' => $giftCard->id,
                            'type' => 'issue',
                            'amount' => $giftCardItem['amount'],
                            'balance_after' => $giftCardItem['amount'],
                            'order_id' => $order->id,
                            'created_by' => $user->id,
                            'note' => 'Gift card issued from order #' . $order->order_number,
                        ]);

                        // Send claim email to recipient if is_gift
                        if ($isGift && $giftCard->recipient_email) {
                            Mail::to($giftCard->recipient_email)->send(new GiftCardClaimMail($giftCard));
                        }

                        // Send purchase confirmation email to the purchaser
                        Mail::to($user->email)->send(new GiftCardPurchaseMail($giftCard));

                        // Notify admins about new gift card purchase
                        $admins = User::role(['ADMIN', 'SUPER'])->get();
                        foreach ($admins as $admin) {
                            $admin->notify(new NewGiftCardPurchased($giftCard));
                        }
                    }
                }

                // Apply gift card payment if selected
                $giftCardAmountUsed = 0;
                $checkoutGiftCardId = session()->get('checkout_gift_card_id');
                if ($checkoutGiftCardId) {
                    $paymentGiftCard = GiftCard::lockForUpdate()->find($checkoutGiftCardId);
                    if ($paymentGiftCard && $paymentGiftCard->canBeUsedBy($user)) {
                        $giftCardAmountUsed = min($total, $paymentGiftCard->balance);
                        if ($giftCardAmountUsed > 0) {
                            // Deduct from gift card
                            $paymentGiftCard->redeem($giftCardAmountUsed, $order, $user);

                            // Update order with gift card info
                            $order->update([
                                'gift_card_id' => $paymentGiftCard->id,
                                'gift_card_amount_used' => $giftCardAmountUsed,
                                'total' => $total - $giftCardAmountUsed,
                            ]);

                            // Update local total for payment processing
                            $total = $total - $giftCardAmountUsed;
                        }
                    }
                    session()->forget('checkout_gift_card_id');
                }

                // Get payment method
                $paymentMethod = PaymentMethod::where('slug', $validated['payment_method'])->first();

                // Create transaction for this order (with gift card deducted amount)
                $transaction = Transaction::create([
                    'transactionable_type' => Order::class,
                    'transactionable_id' => $order->id,
                    'payer_id' => $user->id,
                    'payee_id' => null, // Platform receives payment
                    'payment_method_id' => $paymentMethod?->id,
                    'amount' => $total,
                    'currency' => 'KES', // Kenya Shillings
                    'status' => TransactionStatus::PENDING,
                ]);

                // Handle Pesapal payment (redirect to Pesapal gateway)
                if ($isPesapalPayment) {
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
                    } else {
                        // Pesapal submission failed
                        Log::error('Pesapal: Failed to submit order', [
                            'order_number' => $order->order_number,
                            'order_data' => $pesapalOrderData,
                        ]);
                        throw new \Exception('Failed to initialize payment gateway. Please check your Pesapal configuration or try a different payment method.');
                    }
                }

            // Handle Pesapal payment redirect
            if ($isPesapalPayment) {
                if (!empty($pesapalRedirectUrl)) {
                    DB::commit();
                    if ($cart) {
                        $cart->clear();
                    }
                    session()->forget('cart_gift_cards');

                    Log::info('Redirecting to Pesapal', [
                        'order_number' => $order->order_number,
                        'redirect_url' => $pesapalRedirectUrl,
                    ]);

                    return Inertia::location($pesapalRedirectUrl);
                }

                throw new \Exception('Failed to initialize payment gateway. Please try again or contact support.');
            }

            // Handle M-Pesa Direct payment (STK Push)
            if ($isMpesaDirect) {
                Log::info('M-Pesa Direct payment detected', [
                    'order_number' => $order->order_number,
                    'phone' => $validated['phone'],
                ]);

                $mpesaService = app(MpesaService::class);

                if (!$mpesaService->isValidPhone($validated['phone'])) {
                    throw new \Exception('Please provide a valid M-Pesa phone number (e.g., 07XX XXX XXX)');
                }

                $stkResponse = $mpesaService->stkPush(
                    $validated['phone'],
                    $total,
                    $order->order_number,
                    "Payment for order {$order->order_number}"
                );

                if ($stkResponse['success']) {
                    $transaction->update([
                        'gateway_transaction_id' => $stkResponse['checkout_request_id'],
                    ]);

                    Log::info('M-Pesa STK Push initiated successfully', [
                        'order_number' => $order->order_number,
                        'checkout_request_id' => $stkResponse['checkout_request_id'],
                    ]);

                    DB::commit();

                    return redirect()
                        ->route('checkout.pending', $order)
                        ->with('info', 'Please check your phone for the M-Pesa prompt and enter your PIN to complete payment.');
                }

                throw new \Exception('Failed to initiate M-Pesa payment: ' . ($stkResponse['response_description'] ?? 'Unknown error'));
            }

            // Default path (non-redirect payments)
            DB::commit();

            $order->load('items');

            // Send order confirmation to customer
            $user->notify(new OrderConfirmation($order));

            // Notify admins about new order
            $admins = User::role(['ADMIN', 'SUPER'])->get();
            foreach ($admins as $admin) {
                $admin->notify(new NewOrderPlaced($order));
            }

            Log::info('Checkout successful', [
                'order_number' => $order->order_number,
                'payment_method' => $validated['payment_method'],
            ]);

            // Clear cart and gift cards from session
            if ($cart) {
                $cart->clear();
            }
            session()->forget('cart_gift_cards');

            return redirect()
                ->route('user.orders.show', $order)
                ->with('success', "Order #{$order->order_number} placed successfully.");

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
            return back()->with('error', 'This status change is not allowed.');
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

        return back()->with('success', 'Payment status updated successfully.');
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

    /**
     * Show pending payment page for M-Pesa Direct checkout.
     */
    public function pending(Request $request, Order $order): InertiaResponse
    {
        // Ensure user owns this order
        if ($order->user_id !== $request->user()->id) {
            abort(403);
        }

        // Load order with items and product details
        $order->load(['items.product', 'transactions']);

        $latestTransaction = $order->transactions->first();

        return Inertia::render('checkout-pending', [
            'order' => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'total' => $order->total / 100,
                'formatted_total' => 'KShs ' . number_format($order->total / 100, 2),
                'payment_status' => $order->payment_status->value,
                'status' => $order->status->value,
                'items' => $order->items->map(fn($item) => [
                    'id' => $item->id,
                    'product_name' => $item->product_name,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price / 100,
                    'total' => $item->total / 100,
                    'product' => $item->product ? [
                        'id' => $item->product->id,
                        'name' => $item->product->name,
                        'featured_image_url' => $item->product->featured_image_url,
                    ] : null,
                ]),
                'shipping_phone' => $order->shipping_phone,
            ],
            'transaction' => $latestTransaction ? [
                'id' => $latestTransaction->id,
                'transaction_number' => $latestTransaction->transaction_number,
                'status' => $latestTransaction->status->value,
                'gateway_transaction_id' => $latestTransaction->gateway_transaction_id,
            ] : null,
        ]);
    }

    /**
     * Calculate order-based discount for a user
     * Centralized logic to prevent duplication between showCheckout() and checkout()
     *
     * @param User $user
     * @param int $cartSubtotal Amount in cents
     * @param bool $returnFullData Whether to return full discount data array or just amount
     * @return array|int Returns discount data array or just discount amount in cents
     */
    private function calculateOrderDiscount(User $user, int $cartSubtotal, bool $returnFullData = false): array|int
    {
        if ($cartSubtotal <= 0) {
            return $returnFullData ? ['data' => null, 'amount' => 0] : 0;
        }

        // Get user's completed order count
        // Note: lockForUpdate() is not used here as it's incompatible with count() in PostgreSQL
        // The actual order creation uses proper locking to prevent race conditions
        $completedOrderCount = Order::where('user_id', $user->id)
            ->whereNotIn('status', [OrderStatus::CANCELLED])
            ->count();

        $nextOrderNumber = $completedOrderCount + 1;

        // Check HomepageOffer first
        $homepageDiscount = HomepageOffer::getDiscountForOrder($nextOrderNumber);
        
        if ($homepageDiscount) {
            $discountAmount = ($cartSubtotal * $homepageDiscount->discount_percent) / 100;
            
            if ($returnFullData) {
                return [
                    'data' => [
                        'order_number' => $nextOrderNumber,
                        'percentage' => $homepageDiscount->discount_percent,
                        'title' => $homepageDiscount->main_text,
                        'amount' => $discountAmount,
                        'amount_in_ksh' => $discountAmount / 100,
                        'formatted_amount' => 'KShs ' . number_format($discountAmount / 100, 2),
                    ],
                    'amount' => $discountAmount,
                ];
            }
            
            return $discountAmount;
        }

        // Fallback to OrderDiscount
        $discount = OrderDiscount::getDiscountForOrderNumber($nextOrderNumber);
        
        if ($discount) {
            $discountAmount = $discount->calculateDiscount($cartSubtotal);
            
            if ($returnFullData) {
                return [
                    'data' => [
                        'order_number' => $nextOrderNumber,
                        'percentage' => $discount->discount_percentage,
                        'title' => $discount->title,
                        'amount' => $discountAmount,
                        'amount_in_ksh' => $discountAmount / 100,
                        'formatted_amount' => 'KShs ' . number_format($discountAmount / 100, 2),
                    ],
                    'amount' => $discountAmount,
                ];
            }
            
            return $discountAmount;
        }

        return $returnFullData ? ['data' => null, 'amount' => 0] : 0;
    }
}


