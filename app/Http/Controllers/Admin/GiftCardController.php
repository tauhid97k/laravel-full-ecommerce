<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\GiftCard;
use App\Models\GiftCardProduct;
use App\Models\GiftCardTransaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Mail;
use App\Mail\GiftCardClaimMail;
use Inertia\Inertia;

class GiftCardController extends Controller
{
    // ==================== GIFT CARD PRODUCTS (CATALOG) ====================

    /**
     * Display gift card products listing.
     */
    public function productsIndex(Request $request)
    {
        $query = GiftCardProduct::query()
            ->with(['media'])
            ->withCount('media');

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Status filter
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Sort - default to newest first
        $sortBy = $request->get('sort', 'created_at');
        $sortDir = $request->get('dir', 'desc');
        $query->orderBy($sortBy, $sortDir);

        $products = $query->paginate(20)->appends($request->query());

        return Inertia::render('dashboard/gift-cards/products/index', [
            'products' => $products,
            'filters' => [
                'search' => $request->search,
                'status' => $request->status,
                'sort' => $sortBy,
                'dir' => $sortDir,
            ],
        ]);
    }

    /**
     * Show create gift card product form.
     */
    public function productsCreate()
    {
        return Inertia::render('dashboard/gift-cards/products/create');
    }

    /**
     * Store a new gift card product.
     */
    public function productsStore(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:gift_card_products,slug',
            'description' => 'nullable|string',
            'amount' => 'required|numeric|min:1',
            'status' => 'required|in:draft,published,archived',
            'sort_order' => 'integer|min:0',
            'images' => 'nullable|array',
            'images.*' => 'image|max:5120',
        ]);

        // Convert amount to cents
        $validated['amount'] = (int)($validated['amount'] * 100);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        if ($validated['status'] === 'published') {
            $validated['published_at'] = now();
        }

        $product = GiftCardProduct::create($validated);

        // Handle image uploads
        if ($request->hasFile('images')) {
            $images = $request->file('images');
            foreach ($images as $index => $image) {
                // First image goes to featured, all images go to images collection
                if ($index === 0) {
                    $product->addMediaFromStream(fopen($image->getRealPath(), 'r'))
                        ->usingFileName($image->getClientOriginalName())
                        ->toMediaCollection('featured');
                }
                $product->addMedia($image)->toMediaCollection('images');
            }
        }

        return redirect()->route('management.gift-cards.products.index')
            ->with('success', 'Gift card product created successfully.');
    }

    /**
     * Show gift card product details.
     */
    public function productsShow(GiftCardProduct $giftCardProduct)
    {
        $giftCardProduct->load(['media']);

        // Get issued gift cards stats for this product amount
        $issuedStats = GiftCard::where('original_amount', $giftCardProduct->amount)
            ->selectRaw('COUNT(*) as total_issued')
            ->selectRaw('SUM(original_amount) as total_value')
            ->selectRaw('SUM(balance) as remaining_balance')
            ->selectRaw('SUM(original_amount - balance) as used_value')
            ->first();

        return Inertia::render('dashboard/gift-cards/products/show', [
            'product' => [
                'id' => $giftCardProduct->id,
                'name' => $giftCardProduct->name,
                'slug' => $giftCardProduct->slug,
                'description' => $giftCardProduct->description,
                'amount' => $giftCardProduct->amount,
                'formatted_amount' => $giftCardProduct->formatted_amount ?? $giftCardProduct->formatted_price,
                'status' => $giftCardProduct->status,
                'sort_order' => $giftCardProduct->sort_order,
                'featured_image_url' => $giftCardProduct->featured_image_url,
                'image_urls' => $giftCardProduct->image_urls,
                'sales_count' => $giftCardProduct->sales_count ?? 0,
                'created_at' => $giftCardProduct->created_at->toISOString(),
                'updated_at' => $giftCardProduct->updated_at->toISOString(),
                'published_at' => $giftCardProduct->published_at?->toISOString(),
            ],
            'stats' => [
                'total_issued' => (int) ($issuedStats->total_issued ?? 0),
                'total_value' => (int) ($issuedStats->total_value ?? 0),
                'remaining_balance' => (int) ($issuedStats->remaining_balance ?? 0),
                'used_value' => (int) ($issuedStats->used_value ?? 0),
            ],
        ]);
    }

    /**
     * Show edit gift card product form.
     */
    public function productsEdit(GiftCardProduct $giftCardProduct)
    {
        $giftCardProduct->load(['media']);

        return Inertia::render('dashboard/gift-cards/products/edit', [
            'product' => [
                'id' => $giftCardProduct->id,
                'name' => $giftCardProduct->name,
                'slug' => $giftCardProduct->slug,
                'description' => $giftCardProduct->description,
                'amount' => $giftCardProduct->amount_in_taka,
                'status' => $giftCardProduct->status,
                'sort_order' => $giftCardProduct->sort_order,
                'featured_image_url' => $giftCardProduct->featured_image_url,
                'image_urls' => $giftCardProduct->image_urls,
            ],
        ]);
    }

    /**
     * Update a gift card product.
     */
    public function productsUpdate(Request $request, GiftCardProduct $giftCardProduct)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:gift_card_products,slug,' . $giftCardProduct->id,
            'description' => 'nullable|string',
            'amount' => 'required|numeric|min:1',
            'status' => 'required|in:draft,published,archived',
            'sort_order' => 'integer|min:0',
            'images' => 'nullable|array',
            'images.*' => 'image|max:5120',
        ]);

        // Convert amount to cents
        $validated['amount'] = (int)($validated['amount'] * 100);

        if ($validated['status'] === 'published' && !$giftCardProduct->published_at) {
            $validated['published_at'] = now();
        }

        $giftCardProduct->update($validated);

        // Handle image uploads
        if ($request->hasFile('images')) {
            // Clear existing media if uploading new images
            $giftCardProduct->clearMediaCollection('featured');
            $giftCardProduct->clearMediaCollection('images');

            $images = $request->file('images');
            foreach ($images as $index => $image) {
                // First image goes to featured, all images go to images collection
                if ($index === 0) {
                    $giftCardProduct->addMediaFromStream(fopen($image->getRealPath(), 'r'))
                        ->usingFileName($image->getClientOriginalName())
                        ->toMediaCollection('featured');
                }
                $giftCardProduct->addMedia($image)->toMediaCollection('images');
            }
        }

        return redirect()->route('management.gift-cards.products.index')
            ->with('success', 'Gift card product updated successfully.');
    }

    /**
     * Delete a gift card product.
     */
    public function productsDestroy(GiftCardProduct $giftCardProduct)
    {
        $giftCardProduct->delete();

        return redirect()->route('management.gift-cards.products.index')
            ->with('success', 'Gift card product deleted successfully.');
    }

    // ==================== ISSUED GIFT CARDS ====================

    /**
     * Display all issued gift cards.
     */
    public function index(Request $request)
    {
        $query = GiftCard::query()
            ->with(['purchaser:id,name,email', 'recipient:id,name,email']);

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('code', 'like', "%{$search}%")
                    ->orWhere('recipient_email', 'like', "%{$search}%")
                    ->orWhereHas('purchaser', fn($q) => $q->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"))
                    ->orWhereHas('recipient', fn($q) => $q->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"));
            });
        }

        // Status filter
        if ($request->filled('status')) {
            if ($request->status === 'unclaimed') {
                // Filter for unclaimed gift cards (is_gift=true and claimed_at is null)
                $query->where('is_gift', true)->whereNull('claimed_at');
            } else {
                $query->where('status', $request->status);
            }
        }

        // Usage filter
        if ($request->filled('usage')) {
            match ($request->usage) {
                'unused' => $query->whereColumn('balance', '=', 'original_amount'),
                'partial' => $query->whereColumn('balance', '<', 'original_amount')->where('balance', '>', 0),
                'used' => $query->where('balance', 0),
                default => null,
            };
        }

        // Sort
        $sortBy = $request->get('sort', 'created_at');
        $sortDir = $request->get('dir', 'desc');
        $query->orderBy($sortBy, $sortDir);

        $giftCards = $query->paginate(20)->appends($request->query());

        $giftCards->through(function ($giftCard) {
            return [
                'id' => $giftCard->id,
                'code' => $giftCard->code,
                'original_amount' => $giftCard->original_amount,
                'balance' => $giftCard->balance,
                'formatted_original_amount' => $giftCard->formatted_original_amount,
                'formatted_balance' => $giftCard->formatted_balance,
                'status' => $giftCard->status,
                'is_gift' => $giftCard->is_gift,
                'purchaser' => $giftCard->purchaser ? [
                    'id' => $giftCard->purchaser->id,
                    'name' => $giftCard->purchaser->name,
                    'email' => $giftCard->purchaser->email,
                ] : null,
                'recipient' => $giftCard->recipient ? [
                    'id' => $giftCard->recipient->id,
                    'name' => $giftCard->recipient->name,
                    'email' => $giftCard->recipient->email,
                ] : null,
                'recipient_email' => $giftCard->recipient_email,
                'claimed_at' => $giftCard->claimed_at?->toISOString(),
                'expires_at' => $giftCard->expires_at?->toISOString(),
                'created_at' => $giftCard->created_at->toISOString(),
            ];
        });

        return Inertia::render('dashboard/gift-cards/index', [
            'giftCards' => $giftCards,
            'filters' => [
                'search' => $request->search,
                'status' => $request->status,
                'usage' => $request->usage,
                'sort' => $sortBy,
                'dir' => $sortDir,
            ],
            'statuses' => [
                'pending' => 'Pending',
                'active' => 'Active',
                'unclaimed' => 'Unclaimed',
                'claimed' => 'Claimed',
                'partially_used' => 'Partially Used',
                'fully_used' => 'Fully Used',
                'expired' => 'Expired',
                'cancelled' => 'Cancelled',
            ],
        ]);
    }

    /**
     * Show gift card details.
     */
    public function show(GiftCard $giftCard)
    {
        $giftCard->load([
            'purchaser:id,name,email',
            'recipient:id,name,email',
            'transactions' => fn($q) => $q->with(['order:id,order_number', 'creator:id,name'])->latest(),
        ]);

        return Inertia::render('dashboard/gift-cards/show', [
            'giftCard' => [
                'id' => $giftCard->id,
                'code' => $giftCard->code,
                'name' => $giftCard->name,
                'description' => $giftCard->description,
                'original_amount' => $giftCard->original_amount,
                'balance' => $giftCard->balance,
                'used_amount' => $giftCard->used_amount,
                'formatted_original_amount' => $giftCard->formatted_original_amount,
                'formatted_balance' => $giftCard->formatted_balance,
                'formatted_used_amount' => $giftCard->formatted_used_amount,
                'currency' => $giftCard->currency,
                'status' => $giftCard->status,
                'is_gift' => $giftCard->is_gift,
                'gift_message' => $giftCard->gift_message,
                'purchaser' => $giftCard->purchaser ? [
                    'id' => $giftCard->purchaser->id,
                    'name' => $giftCard->purchaser->name,
                    'email' => $giftCard->purchaser->email,
                ] : null,
                'recipient' => $giftCard->recipient ? [
                    'id' => $giftCard->recipient->id,
                    'name' => $giftCard->recipient->name,
                    'email' => $giftCard->recipient->email,
                ] : null,
                'recipient_email' => $giftCard->recipient_email,
                'claim_token' => $giftCard->claim_token,
                'claimed_at' => $giftCard->claimed_at?->toISOString(),
                'expires_at' => $giftCard->expires_at?->toISOString(),
                'activated_at' => $giftCard->activated_at?->toISOString(),
                'created_at' => $giftCard->created_at->toISOString(),
                'transactions' => $giftCard->transactions->map(fn($t) => $t->formatForFrontend()),
            ],
        ]);
    }

    /**
     * Adjust gift card balance (admin only).
     */
    public function adjust(Request $request, GiftCard $giftCard)
    {
        $validated = $request->validate([
            'amount' => 'required|numeric',
            'note' => 'nullable|string|max:500',
        ]);

        // Convert to cents
        $amount = (int)($validated['amount'] * 100);

        $success = $giftCard->adminAdjust($amount, Auth::user(), $validated['note']);

        if (!$success) {
            return back()->withErrors(['amount' => 'Invalid adjustment amount.']);
        }

        return back()->with('success', 'Gift card balance adjusted successfully.');
    }

    /**
     * Extend gift card expiry.
     */
    public function extendExpiry(Request $request, GiftCard $giftCard)
    {
        $validated = $request->validate([
            'expires_at' => 'required|date|after:today',
        ]);

        $giftCard->update([
            'expires_at' => $validated['expires_at'],
        ]);

        return back()->with('success', 'Gift card expiry extended successfully.');
    }

    /**
     * Cancel a gift card.
     */
    public function cancel(Request $request, GiftCard $giftCard)
    {
        $validated = $request->validate([
            'reason' => 'nullable|string|max:500',
        ]);

        $giftCard->cancel(Auth::user(), $validated['reason'] ?? null);

        return back()->with('success', 'Gift card cancelled successfully.');
    }

    /**
     * Resend claim email for unclaimed gift card.
     */
    public function resendClaimEmail(GiftCard $giftCard)
    {
        if (!$giftCard->canBeClaimed()) {
            return back()->withErrors(['error' => 'This gift card cannot be claimed.']);
        }

        Mail::to($giftCard->recipient_email)->send(new GiftCardClaimMail($giftCard));

        return back()->with('success', 'Claim email resent successfully.');
    }
}
