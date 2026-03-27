<?php

namespace App\Http\Controllers;

use App\Http\Requests\Cart\AddToCartRequest;
use App\Http\Requests\Cart\AddEventToCartRequest;
use App\Http\Requests\Cart\UpdateCartItemRequest;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\Event;
use App\Models\HomepageOffer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    /**
     * Display the cart.
     */
    public function index(Request $request): Response|JsonResponse
    {
        $cart = $this->getCart($request);

        $cart->load([
            'items.product' => function ($query) {
                $query->select('id', 'user_id', 'name', 'slug', 'price', 'discount_type', 'discount_value', 'stock_count', 'status', 'moderation_status')
                    ->with(['media', 'user:id,name']);
            },
            'items.event' => function ($query) {
                $query->select('id', 'title', 'slug', 'price_per_ticket', 'event_date', 'start_time', 'end_time', 'location', 'venue', 'available_tickets', 'max_capacity', 'status')
                    ->with(['media']);
            }
        ]);

        // Transform items with computed attributes (formatted in KShs)
        $items = $cart->items->map(function ($item) {
            $effectivePrice = $item->effective_unit_price;
            $unitPriceInKsh = $effectivePrice / 100;
            $totalInKsh = $item->total / 100;

            $data = [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'event_id' => $item->event_id,
                'pricing_tier' => $item->pricing_tier ?? 'regular',
                'quantity' => $item->quantity,
                'unit_price' => $effectivePrice,
                'unit_price_in_ksh' => $unitPriceInKsh,
                'formatted_unit_price' => 'KShs ' . number_format($unitPriceInKsh, 2),
                'total' => $item->total,
                'total_in_ksh' => $totalInKsh,
                'formatted_total' => 'KShs ' . number_format($totalInKsh, 2),
                'type' => $item->isProduct() ? 'product' : 'event',
            ];

            if ($item->isProduct() && $item->product) {
                $data['product'] = [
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
                    'is_available' => $item->product->isVisible() && $item->product->isInStock(),
                    'featured_image_url' => $item->product->featured_image_url,
                    'categories' => $item->product->categories ?? [],
                ];
                $data['event'] = null;
            } elseif ($item->isEvent() && $item->event) {
                $data['event'] = [
                    'id' => $item->event->id,
                    'title' => $item->event->title,
                    'slug' => $item->event->slug,
                    'price_per_ticket' => $item->event->price_per_ticket,
                    'formatted_price_per_ticket' => $item->event->formatted_price_per_ticket,
                    'event_date' => $item->event->event_date->format('Y-m-d'),
                    'start_time' => $item->event->start_time,
                    'end_time' => $item->event->end_time,
                    'location' => $item->event->location,
                    'venue' => $item->event->venue,
                    'available_tickets' => $item->event->available_tickets,
                    'is_available' => $item->event->isAvailableForBooking(),
                    'featured_image_url' => $item->event->featured_image_url,
                ];
                $data['product'] = null;
            } else {
                $data['product'] = null;
                $data['event'] = null;
            }

            return $data;
        });

        // Get top rated products for carousel
        $topRatedProducts = \App\Models\Product::query()
            ->select([
                'id', 'user_id', 'name', 'slug', 'price', 'discount_type', 'discount_value',
                'stock_count', 'status', 'moderation_status', 'published_at', 'sales_count',
            ])
            ->with(['media', 'categories:id,name,slug'])
            ->visible()
            ->inStock()
            ->whereHas('reviews')
            ->withAvg('reviews', 'rating')
            ->orderBy('reviews_avg_rating', 'desc')
            ->limit(8)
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

        // Calculate shipping options (matching checkout page logic)
        $subtotalInKsh = $cart->subtotal / 100;
        $defaultShippingInCents = 30000; // 300 KShs
        $freeDeliveryThreshold = HomepageOffer::getFreeDeliveryThreshold();

        $shippingChargeInCents = $defaultShippingInCents;
        $shippingLabel = 'KShs ' . number_format($defaultShippingInCents / 100, 2);

        if ($freeDeliveryThreshold && $subtotalInKsh >= $freeDeliveryThreshold) {
            $shippingChargeInCents = 0;
            $shippingLabel = 'Free Delivery';
        }

        $totalInKsh = $subtotalInKsh + ($shippingChargeInCents / 100);

        // Get gift cards from session
        $giftCardItems = collect(session()->get('cart_gift_cards', []))->map(function ($item, $index) {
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
                'event' => null,
            ];
        })->values();

        // Calculate gift card totals
        $giftCardSubtotal = $giftCardItems->sum('total');
        $giftCardSubtotalInKsh = $giftCardSubtotal / 100;

        // Combined totals
        $combinedSubtotalInKsh = $subtotalInKsh + $giftCardSubtotalInKsh;
        $combinedTotalItems = $cart->total_items + $giftCardItems->sum('quantity');

        // Recalculate shipping with combined subtotal
        if ($freeDeliveryThreshold && $combinedSubtotalInKsh >= $freeDeliveryThreshold) {
            $shippingChargeInCents = 0;
            $shippingLabel = 'Free Delivery';
        }

        $totalInKsh = $combinedSubtotalInKsh + ($shippingChargeInCents / 100);

        $cartData = [
            'items' => $items,
            'gift_card_items' => $giftCardItems,
            'total_items' => $combinedTotalItems,
            'subtotal' => $cart->subtotal + $giftCardSubtotal,
            'subtotal_in_ksh' => $combinedSubtotalInKsh,
            'formatted_subtotal' => 'KShs ' . number_format($combinedSubtotalInKsh, 2),
            'shipping_charge' => $shippingChargeInCents, // In cents
            'shipping_label' => $shippingLabel,
            'total' => $totalInKsh * 100, // In cents
            'total_in_ksh' => $totalInKsh,
            'formatted_total' => 'KShs ' . number_format($totalInKsh, 2),
        ];

        // Return JSON for AJAX requests (cart drawer)
        if ($request->wantsJson() || $request->expectsJson()) {
            return response()->json([
                'cart' => $cartData,
                'topRatedProducts' => $topRatedProducts,
            ]);
        }

        return Inertia::render('cart/index', [
            'cart' => $cartData,
            'topRatedProducts' => $topRatedProducts,
        ]);
    }

    /**
     * Add item to cart.
     */
    public function store(AddToCartRequest $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validated();
        $product = Product::findOrFail($validated['product_id']);

        // Check if product is available
        if (!$product->isVisible()) {
            return $this->errorResponse($request, 'This product is currently unavailable.');
        }

        if (!$product->isInStock()) {
            return $this->errorResponse($request, 'This product is out of stock.');
        }

        if ($product->stock_count < $validated['quantity']) {
            return $this->errorResponse($request, "Only {$product->stock_count} items available in stock.");
        }

        $cart = $this->getCart($request);

        // Check if product already in cart
        $existingItem = $cart->items()->where('product_id', $product->id)->first();

        if ($existingItem) {
            $newQuantity = $existingItem->quantity + $validated['quantity'];

            if ($newQuantity > $product->stock_count) {
                return $this->errorResponse($request, "Only {$product->stock_count} items available in stock.");
            }

            $existingItem->update(['quantity' => $newQuantity]);
        } else {
            $cart->items()->create([
                'product_id' => $product->id,
                'quantity' => $validated['quantity'],
                'unit_price' => $product->discounted_price, // Store discounted price in cents
            ]);
        }

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Product added to cart.',
                'cart_count' => $cart->fresh()->total_items,
            ]);
        }

        return back()->with('success', 'Product added to cart.');
    }

    /**
     * Add event to cart.
     */
    public function addEvent(AddEventToCartRequest $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validated();
        $event = Event::findOrFail($validated['event_id']);

        // Check if event is available
        if (!$event->isAvailableForBooking()) {
            return $this->errorResponse($request, 'This event is currently unavailable for booking.');
        }

        // Check available tickets
        if ($event->max_capacity && $event->available_tickets < $validated['quantity']) {
            return $this->errorResponse($request, "Only {$event->available_tickets} tickets available.");
        }

        $cart = $this->getCart($request);

        $requestedQty = (int)$validated['quantity'];

        // Determine early bird allocation with atomic locking to prevent overselling
        $earlyBirdQty = 0;
        $regularQty = $requestedQty;

        if ($event->isEarlyBirdActive()) {
            if ($event->early_bird_type === 'date') {
                // All tickets qualify while within date window
                $earlyBirdQty = $requestedQty;
                $regularQty = 0;
            } elseif ($event->early_bird_type === 'quota') {
                // Lock event row to prevent concurrent modifications
                $event = Event::where('id', $event->id)->lockForUpdate()->first();
                
                // Calculate total early bird tickets already in carts (not just completed bookings)
                $earlyBirdInCarts = \App\Models\CartItem::where('event_id', $event->id)
                    ->where('pricing_tier', 'early_bird')
                    ->sum('quantity');
                
                $limit = (int)($event->early_bird_ticket_limit ?? 0);
                $remainingEarlyBird = max(0, $limit - $earlyBirdInCarts);
                $earlyBirdQty = min($requestedQty, $remainingEarlyBird);
                $regularQty = $requestedQty - $earlyBirdQty;
            }
        }

        if ($earlyBirdQty > 0) {
            $existingEarly = $cart->items()
                ->where('event_id', $event->id)
                ->where('pricing_tier', 'early_bird')
                ->first();

            if ($existingEarly) {
                $existingEarly->update(['quantity' => $existingEarly->quantity + $earlyBirdQty]);
            } else {
                $cart->items()->create([
                    'event_id' => $event->id,
                    'pricing_tier' => 'early_bird',
                    'quantity' => $earlyBirdQty,
                    'unit_price' => $event->getTicketPriceForTier('early_bird'),
                ]);
            }
        }

        if ($regularQty > 0) {
            $existingRegular = $cart->items()
                ->where('event_id', $event->id)
                ->where('pricing_tier', 'regular')
                ->first();

            if ($existingRegular) {
                $existingRegular->update(['quantity' => $existingRegular->quantity + $regularQty]);
            } else {
                $cart->items()->create([
                    'event_id' => $event->id,
                    'pricing_tier' => 'regular',
                    'quantity' => $regularQty,
                    'unit_price' => $event->getTicketPriceForTier('regular'),
                ]);
            }
        }

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Event added to cart.',
                'cart_count' => $cart->fresh()->total_items,
            ]);
        }

        return back()->with('success', 'Event added to cart.');
    }

    /**
     * Update cart item quantity.
     */
    public function update(UpdateCartItemRequest $request, CartItem $cartItem): RedirectResponse|JsonResponse
    {
        $cart = $this->getCart($request);

        // Ensure item belongs to user's cart
        if ($cartItem->cart_id !== $cart->id) {
            abort(403);
        }

        $validated = $request->validated();

        // Check stock/availability based on item type
        if ($cartItem->isProduct() && $cartItem->product) {
            if ($validated['quantity'] > $cartItem->product->stock_count) {
                return $this->errorResponse($request, "Only {$cartItem->product->stock_count} items available in stock.");
            }
        } elseif ($cartItem->isEvent() && $cartItem->event) {
            if ($cartItem->event->max_capacity && $validated['quantity'] > $cartItem->event->available_tickets) {
                return $this->errorResponse($request, "Only {$cartItem->event->available_tickets} tickets available.");
            }
        }

        $cartItem->update(['quantity' => $validated['quantity']]);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Cart updated.',
                'item' => [
                    'quantity' => $cartItem->quantity,
                    'total_in_kshs' => $cartItem->total_in_kshs,
                    'formatted_total' => $cartItem->formatted_total,
                ],
                'cart' => [
                    'total_items' => $cart->fresh()->total_items,
                    'subtotal_in_kshs' => $cart->fresh()->subtotal_in_kshs,
                    'formatted_subtotal' => $cart->fresh()->formatted_subtotal,
                ],
            ]);
        }

        return back()->with('success', 'Cart updated.');
    }

    /**
     * Remove item from cart.
     */
    public function destroy(Request $request, CartItem $cartItem): RedirectResponse|JsonResponse
    {
        $cart = $this->getCart($request);

        // Ensure item belongs to user's cart
        if ($cartItem->cart_id !== $cart->id) {
            abort(403);
        }

        $cartItem->delete();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Product removed from cart.',
                'cart_count' => $cart->fresh()->total_items,
            ]);
        }

        return back()->with('success', 'Product removed from cart.');
    }

    /**
     * Clear entire cart.
     */
    public function clear(Request $request): RedirectResponse|JsonResponse
    {
        $cart = $this->getCart($request);
        $cart->clear();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Cart cleared.',
            ]);
        }

        return back()->with('success', 'Cart cleared.');
    }

    /**
     * Get cart count (for header badge).
     */
    public function count(Request $request): JsonResponse
    {
        $cart = $this->getCart($request);

        // Include gift cards from session
        $giftCardCount = collect(session()->get('cart_gift_cards', []))->sum(fn($item) => $item['quantity'] ?? 1);

        return response()->json([
            'count' => $cart->total_items + $giftCardCount,
        ]);
    }

    /**
     * Get or create cart for current user/session.
     */
    private function getCart(Request $request): Cart
    {
        $user = $request->user();

        if ($user) {
            $cart = Cart::firstOrCreate(['user_id' => $user->id]);

            // Merge guest cart if exists
            $sessionId = $request->session()->getId();
            $guestCart = Cart::where('session_id', $sessionId)->first();

            if ($guestCart && $guestCart->id !== $cart->id) {
                $cart->mergeFrom($guestCart);
            }

            return $cart;
        }

        // Guest cart
        $sessionId = $request->session()->getId();
        return Cart::firstOrCreate(['session_id' => $sessionId]);
    }

    /**
     * Return error response based on request type.
     */
    private function errorResponse(Request $request, string $message): RedirectResponse|JsonResponse
    {
        if ($request->wantsJson()) {
            return response()->json([
                'success' => false,
                'message' => $message,
            ], 422);
        }

        return back()->with('error', $message);
    }
}
