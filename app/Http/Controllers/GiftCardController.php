<?php

namespace App\Http\Controllers;

use App\Models\GiftCard;
use App\Models\GiftCardProduct;
use App\Models\GiftCardTransaction;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class GiftCardController extends Controller
{
    /**
     * Display gift card products listing (similar to shop page).
     */
    public function index(Request $request)
    {
        $giftCardProducts = GiftCardProduct::query()
            ->with(['media'])
            ->visible()
            ->ordered()
            ->paginate(20);

        $giftCardProducts->through(fn($product) => $product->formatForFrontend());

        // Get price range for all visible gift cards
        $priceStats = GiftCardProduct::query()
            ->visible()
            ->selectRaw('MIN(amount) as min_amount, MAX(amount) as max_amount')
            ->first();

        $priceRange = null;
        if ($priceStats && $priceStats->min_amount && $priceStats->max_amount) {
            $priceRange = [
                'min' => $priceStats->min_amount,
                'max' => $priceStats->max_amount,
                'minFormatted' => 'KShs ' . number_format($priceStats->min_amount / 100, 2),
                'maxFormatted' => 'KShs ' . number_format($priceStats->max_amount / 100, 2),
            ];
        }

        return Inertia::render('gift-cards/index', [
            'giftCardProducts' => $giftCardProducts,
            'priceRange' => $priceRange,
            'seo' => [
                'title' => 'Gift Cards - KenyaCaliforniaWines',
                'description' => 'Purchase gift cards for your loved ones. Perfect for any occasion - birthdays, holidays, or just because. Available in multiple denominations.',
                'canonical' => url('/gifting'),
            ],
        ]);
    }

    /**
     * Display gift card product detail page with amount selection.
     */
    public function show(Request $request, GiftCardProduct $giftCardProduct)
    {
        if (!$giftCardProduct->isVisible()) {
            abort(404);
        }

        $giftCardProduct->load(['media']);
        $giftCardProduct->formatForDetail();

        // Get all available gift card products for amount selection
        $availableAmounts = GiftCardProduct::query()
            ->visible()
            ->ordered()
            ->get()
            ->map(fn($p) => [
                'id' => $p->id,
                'name' => $p->name,
                'slug' => $p->slug,
                'amount' => $p->amount,
                'formatted_amount' => $p->formatted_amount,
            ]);

        return Inertia::render('gift-cards/show', [
            'giftCardProduct' => $giftCardProduct,
            'availableAmounts' => $availableAmounts,
            'seo' => [
                'title' => $giftCardProduct->name . ' - Gift Cards',
                'description' => $giftCardProduct->description
                    ?: "Purchase a {$giftCardProduct->formatted_amount} gift card. Perfect gift for wine lovers!",
                'canonical' => url("/gifting/{$giftCardProduct->slug}"),
                'ogImage' => $giftCardProduct->featured_image_url,
                'ogType' => 'product',
            ],
        ]);
    }

    /**
     * Purchase/add gift card to cart.
     */
    public function purchase(Request $request)
    {
        $validated = $request->validate([
            'gift_card_product_id' => 'required|exists:gift_card_products,id',
            'is_gift' => 'boolean',
            'recipient_email' => 'required_if:is_gift,true|nullable|email',
            'gift_message' => 'nullable|string|max:500',
            'quantity' => 'integer|min:1|max:10',
        ]);

        $giftCardProduct = GiftCardProduct::findOrFail($validated['gift_card_product_id']);

        if (!$giftCardProduct->isVisible()) {
            return back()->withErrors(['gift_card_product_id' => 'This gift card is not available.']);
        }

        // Add to cart via session (similar to how products work)
        $cartGiftCards = session()->get('cart_gift_cards', []);

        $cartItem = [
            'gift_card_product_id' => $giftCardProduct->id,
            'name' => $giftCardProduct->name,
            'amount' => $giftCardProduct->amount,
            'formatted_amount' => $giftCardProduct->formatted_amount,
            'is_gift' => $validated['is_gift'] ?? false,
            'recipient_email' => $validated['recipient_email'] ?? null,
            'gift_message' => $validated['gift_message'] ?? null,
            'quantity' => $validated['quantity'] ?? 1,
            'featured_image_url' => $giftCardProduct->featured_image_url,
        ];

        $cartGiftCards[] = $cartItem;
        session()->put('cart_gift_cards', $cartGiftCards);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Gift card added to cart',
                'cart_gift_cards' => $cartGiftCards,
            ]);
        }

        return redirect()->route('cart.index')->with('success', 'Gift card added to cart!');
    }

    /**
     * Remove gift card from cart by index.
     */
    public function removeFromCart(Request $request, int $index)
    {
        $cartGiftCards = session()->get('cart_gift_cards', []);

        if (isset($cartGiftCards[$index])) {
            unset($cartGiftCards[$index]);
            $cartGiftCards = array_values($cartGiftCards); // Re-index array
            session()->put('cart_gift_cards', $cartGiftCards);

            if ($request->wantsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Gift card removed from cart',
                ]);
            }

            return redirect()->route('cart.index')->with('success', 'Gift card removed from cart!');
        }

        if ($request->wantsJson()) {
            return response()->json([
                'success' => false,
                'message' => 'Gift card not found in cart',
            ], 404);
        }

        return redirect()->route('cart.index')->withErrors(['error' => 'Gift card not found in cart']);
    }

    /**
     * Claim a gift card using claim token.
     */
    public function claim(Request $request)
    {
        $validated = $request->validate([
            'token' => 'required|string',
        ]);

        // Include soft-deleted records in case it was accidentally deleted
        $giftCard = GiftCard::withTrashed()->where('claim_token', $validated['token'])->first();

        Log::info('Gift card claim attempt', [
            'token' => substr($validated['token'], 0, 10) . '...',
            'found' => $giftCard !== null,
            'status' => $giftCard?->status,
            'claim_token_exists' => $giftCard?->claim_token !== null,
            'recipient_user_id' => $giftCard?->recipient_user_id,
            'is_gift' => $giftCard?->is_gift,
        ]);

        if (!$giftCard) {
            return Inertia::render('gift-cards/claim', [
                'error' => 'Invalid or expired claim link.',
                'token' => $validated['token'],
            ]);
        }

        // Check if soft-deleted
        if ($giftCard->trashed()) {
            return Inertia::render('gift-cards/claim', [
                'error' => 'This gift card has been deleted and is no longer available.',
                'token' => $validated['token'],
            ]);
        }

        if (!$giftCard->canBeClaimed()) {
            // Provide more specific error messages
            $reason = 'This gift card cannot be claimed.';
            if ($giftCard->status !== 'active') {
                $reason = "Gift card status is '{$giftCard->status}' instead of 'active'.";
            } elseif ($giftCard->claim_token === null) {
                $reason = 'This gift card has already been claimed.';
            } elseif ($giftCard->recipient_user_id !== null) {
                $reason = 'This gift card has already been assigned to a user.';
            }

            Log::warning('Gift card cannot be claimed', [
                'gift_card_id' => $giftCard->id,
                'reason' => $reason,
            ]);

            return Inertia::render('gift-cards/claim', [
                'error' => $reason,
                'token' => $validated['token'],
            ]);
        }

        // If user is not logged in, show claim page with login prompt
        if (!Auth::check()) {
            return Inertia::render('gift-cards/claim', [
                'giftCard' => [
                    'formatted_original_amount' => $giftCard->formatted_original_amount,
                    'gift_message' => $giftCard->gift_message,
                    'purchaser_name' => $giftCard->purchaser?->name ?? 'Someone special',
                    'expires_at' => $giftCard->expires_at?->toISOString(),
                ],
                'token' => $validated['token'],
                'needsAuth' => true,
            ]);
        }

        // Claim the gift card for the logged-in user
        $giftCard->claim(Auth::user());

        return redirect()->route('user.gift-cards.index')
            ->with('success', 'Gift card claimed successfully! You can now use it at checkout.');
    }

    /**
     * Process claim after authentication.
     */
    public function processClaim(Request $request)
    {
        $validated = $request->validate([
            'token' => 'required|string',
        ]);

        $giftCard = GiftCard::where('claim_token', $validated['token'])->first();

        if (!$giftCard || !$giftCard->canBeClaimed()) {
            return back()->withErrors(['token' => 'Invalid or expired claim link.']);
        }

        $giftCard->claim(Auth::user());

        return redirect()->route('user.gift-cards.index')
            ->with('success', 'Gift card claimed successfully! You can now use it at checkout.');
    }

    /**
     * Get user's available gift cards for checkout.
     */
    public function getAvailableForCheckout(Request $request)
    {
        if (!Auth::check()) {
            return response()->json([]);
        }

        $giftCards = GiftCard::forUser(Auth::user())
            ->usable()
            ->orderBy('expires_at')
            ->orderBy('balance')
            ->get()
            ->map(fn($gc) => $gc->formatForFrontend());

        return response()->json($giftCards);
    }

    /**
     * Apply gift card to order (at checkout).
     */
    public function apply(Request $request)
    {
        $validated = $request->validate([
            'gift_card_id' => 'required|uuid|exists:gift_cards,id',
        ]);

        if (!Auth::check()) {
            return response()->json(['success' => false, 'message' => 'Please login to use gift cards.'], 401);
        }

        $giftCard = GiftCard::find($validated['gift_card_id']);

        if (!$giftCard->canBeUsedBy(Auth::user())) {
            return response()->json(['success' => false, 'message' => 'This gift card cannot be used.'], 400);
        }

        // Store selected gift card in session for checkout
        session()->put('checkout_gift_card_id', $giftCard->id);

        return response()->json([
            'success' => true,
            'message' => 'Gift card applied!',
            'gift_card' => $giftCard->formatForFrontend(),
        ]);
    }

    /**
     * Remove gift card from checkout.
     */
    public function remove(Request $request)
    {
        session()->forget('checkout_gift_card_id');

        return response()->json([
            'success' => true,
            'message' => 'Gift card removed.',
        ]);
    }

    /**
     * Redeem gift card for an order (called during order processing).
     */
    public function redeem(Request $request, Order $order)
    {
        $giftCardId = session()->get('checkout_gift_card_id');

        if (!$giftCardId) {
            return null;
        }

        $giftCard = GiftCard::find($giftCardId);

        if (!$giftCard || !$giftCard->canBeUsedBy(Auth::user())) {
            session()->forget('checkout_gift_card_id');
            return null;
        }

        $orderTotal = $order->total;
        $usableAmount = min($orderTotal, $giftCard->balance);

        if ($usableAmount <= 0) {
            return null;
        }

        DB::beginTransaction();
        try {
            // Lock the gift card row
            $giftCard = GiftCard::lockForUpdate()->find($giftCard->id);

            // Redeem
            $giftCard->redeem($usableAmount, $order, Auth::user());

            // Update order
            $order->update([
                'gift_card_amount_used' => $usableAmount,
                'gift_card_id' => $giftCard->id,
                'total' => $order->total - $usableAmount,
            ]);

            DB::commit();
            session()->forget('checkout_gift_card_id');

            return $usableAmount;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
}
