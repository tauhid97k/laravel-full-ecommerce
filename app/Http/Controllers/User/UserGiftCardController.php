<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\GiftCard;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use App\Mail\GiftCardClaimMail;
use Inertia\Inertia;

class UserGiftCardController extends Controller
{
    /**
     * Display user's gift cards (both purchased and received).
     */
    public function index(Request $request)
    {
        $user = Auth::user();

        // Gift cards received (owned)
        $receivedGiftCards = GiftCard::forUser($user)
            ->with(['purchaser:id,name'])
            ->orderByDesc('created_at')
            ->get()
            ->map(fn($gc) => [
                'id' => $gc->id,
                'code' => $gc->code,
                'original_amount' => $gc->original_amount,
                'balance' => $gc->balance,
                'formatted_original_amount' => $gc->formatted_original_amount,
                'formatted_balance' => $gc->formatted_balance,
                'status' => $gc->status,
                'is_usable' => $gc->isUsable(),
                'is_expired' => $gc->isExpired(),
                'is_gift' => $gc->is_gift,
                'gift_message' => $gc->gift_message,
                'from' => $gc->purchaser?->name ?? 'Store',
                'expires_at' => $gc->expires_at?->toISOString(),
                'claimed_at' => $gc->claimed_at?->toISOString(),
                'created_at' => $gc->created_at->toISOString(),
            ]);

        // Gift cards purchased (sent to others)
        $purchasedGiftCards = GiftCard::purchasedBy($user)
            ->where('is_gift', true)
            ->with(['recipient:id,name,email'])
            ->orderByDesc('created_at')
            ->get()
            ->map(fn($gc) => [
                'id' => $gc->id,
                'code' => $gc->code,
                'original_amount' => $gc->original_amount,
                'balance' => $gc->balance,
                'formatted_original_amount' => $gc->formatted_original_amount,
                'formatted_balance' => $gc->formatted_balance,
                'status' => $gc->status,
                'is_claimed' => $gc->isClaimed(),
                'recipient_email' => $gc->recipient_email,
                'recipient_name' => $gc->recipient?->name,
                'gift_message' => $gc->gift_message,
                'expires_at' => $gc->expires_at?->toISOString(),
                'claimed_at' => $gc->claimed_at?->toISOString(),
                'created_at' => $gc->created_at->toISOString(),
            ]);

        return Inertia::render('user/gift-cards/index', [
            'receivedGiftCards' => $receivedGiftCards,
            'purchasedGiftCards' => $purchasedGiftCards,
        ]);
    }

    /**
     * Show gift card details with transaction history.
     */
    public function show(GiftCard $giftCard)
    {
        $user = Auth::user();

        // Ensure user can view this gift card
        if (!$giftCard->isOwnedBy($user) && !$giftCard->isPurchasedBy($user)) {
            return redirect()->route('user.gift-cards.index')
                ->with('error', 'You do not have permission to view this gift card.');
        }

        $giftCard->load([
            'purchaser:id,name',
            'recipient:id,name,email',
            'transactions' => fn($q) => $q->with(['order:id,order_number'])->latest(),
        ]);

        return Inertia::render('user/gift-cards/show', [
            'giftCard' => [
                'id' => $giftCard->id,
                'code' => $giftCard->code,
                'original_amount' => $giftCard->original_amount,
                'balance' => $giftCard->balance,
                'used_amount' => $giftCard->used_amount,
                'formatted_original_amount' => $giftCard->formatted_original_amount,
                'formatted_balance' => $giftCard->formatted_balance,
                'formatted_used_amount' => $giftCard->formatted_used_amount,
                'status' => $giftCard->status,
                'is_usable' => $giftCard->isUsable(),
                'is_expired' => $giftCard->isExpired(),
                'is_gift' => $giftCard->is_gift,
                'gift_message' => $giftCard->gift_message,
                'is_owned' => $giftCard->isOwnedBy($user),
                'is_purchased' => $giftCard->isPurchasedBy($user),
                'from' => $giftCard->purchaser?->name ?? 'Store',
                'recipient_email' => $giftCard->recipient_email,
                'recipient_name' => $giftCard->recipient?->name,
                'expires_at' => $giftCard->expires_at?->toISOString(),
                'claimed_at' => $giftCard->claimed_at?->toISOString(),
                'created_at' => $giftCard->created_at->toISOString(),
                'transactions' => $giftCard->transactions->map(fn($t) => [
                    'id' => $t->id,
                    'type' => $t->type,
                    'type_display' => $t->type_display,
                    'amount' => $t->amount,
                    'formatted_amount' => $t->formatted_amount,
                    'balance_after' => $t->balance_after,
                    'formatted_balance_after' => $t->formatted_balance_after,
                    'order_number' => $t->order?->order_number,
                    'created_at' => $t->created_at->toISOString(),
                ]),
            ],
        ]);
    }

    /**
     * Resend claim email for a gift card purchased by user.
     */
    public function resendClaimEmail(GiftCard $giftCard)
    {
        $user = Auth::user();

        if (!$giftCard->isPurchasedBy($user)) {
            abort(403);
        }

        if (!$giftCard->canBeClaimed()) {
            return back()->withErrors(['error' => 'This gift card has already been claimed.']);
        }

        Mail::to($giftCard->recipient_email)->send(new GiftCardClaimMail($giftCard));

        return back()->with('success', 'Claim email resent successfully.');
    }
}
