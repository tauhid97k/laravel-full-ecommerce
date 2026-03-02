<?php

namespace Database\Seeders;

use App\Models\GiftCard;
use App\Models\GiftCardTransaction;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class GiftCardSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get some users to use as purchasers and recipients
        $users = User::take(5)->get();

        if ($users->count() < 2) {
            $this->command->warn('Not enough users to create gift cards. Please seed users first.');
            return;
        }

        $purchaser = $users->first();
        $recipient = $users->skip(1)->first();

        $giftCards = [];

        // 1. Self-purchase, fully available (CLAIMED)
        $gc1 = GiftCard::create([
            'code' => 'GIFT-' . strtoupper(Str::random(4)) . '-' . strtoupper(Str::random(4)),
            'name' => 'KShs 2,500 Gift Card',
            'slug' => 'gc-' . Str::random(8),
            'original_amount' => 250000,
            'balance' => 250000,
            'currency' => 'KES',
            'status' => 'claimed',
            'purchaser_user_id' => $purchaser->id,
            'recipient_user_id' => $purchaser->id,
            'is_gift' => false,
            'claimed_at' => now(),
            'activated_at' => now(),
            'expires_at' => now()->addYear(),
        ]);
        $this->createIssueTransaction($gc1, $purchaser);
        $giftCards[] = $gc1;

        // 2. Self-purchase, partially used
        $gc2 = GiftCard::create([
            'code' => 'GIFT-' . strtoupper(Str::random(4)) . '-' . strtoupper(Str::random(4)),
            'name' => 'KShs 5,000 Gift Card',
            'slug' => 'gc-' . Str::random(8),
            'original_amount' => 500000,
            'balance' => 320000, // 3,200 remaining
            'currency' => 'KES',
            'status' => 'partially_used',
            'purchaser_user_id' => $purchaser->id,
            'recipient_user_id' => $purchaser->id,
            'is_gift' => false,
            'claimed_at' => now()->subDays(10),
            'activated_at' => now()->subDays(10),
            'expires_at' => now()->addMonths(10),
        ]);
        $this->createIssueTransaction($gc2, $purchaser);
        $this->createRedeemTransaction($gc2, 180000, 320000); // Redeemed 1,800
        $giftCards[] = $gc2;

        // 3. Self-purchase, fully used
        $gc3 = GiftCard::create([
            'code' => 'GIFT-' . strtoupper(Str::random(4)) . '-' . strtoupper(Str::random(4)),
            'name' => 'KShs 1,000 Gift Card',
            'slug' => 'gc-' . Str::random(8),
            'original_amount' => 100000,
            'balance' => 0,
            'currency' => 'KES',
            'status' => 'fully_used',
            'purchaser_user_id' => $purchaser->id,
            'recipient_user_id' => $purchaser->id,
            'is_gift' => false,
            'claimed_at' => now()->subMonth(),
            'activated_at' => now()->subMonth(),
            'expires_at' => now()->addMonths(6),
        ]);
        $this->createIssueTransaction($gc3, $purchaser);
        $this->createRedeemTransaction($gc3, 60000, 40000);
        $this->createRedeemTransaction($gc3, 40000, 0);
        $giftCards[] = $gc3;

        // 4. Gift to someone, claimed and available
        $gc4 = GiftCard::create([
            'code' => 'GIFT-' . strtoupper(Str::random(4)) . '-' . strtoupper(Str::random(4)),
            'name' => 'KShs 2,500 Gift Card',
            'slug' => 'gc-' . Str::random(8),
            'original_amount' => 250000,
            'balance' => 250000,
            'currency' => 'KES',
            'status' => 'claimed',
            'purchaser_user_id' => $purchaser->id,
            'recipient_email' => $recipient->email,
            'recipient_user_id' => $recipient->id,
            'is_gift' => true,
            'gift_message' => 'Happy Birthday! Enjoy some great wine on me! 🍷',
            'claimed_at' => now()->subDays(5),
            'activated_at' => now()->subWeek(),
            'expires_at' => now()->addYear(),
        ]);
        $this->createIssueTransaction($gc4, $purchaser);
        $giftCards[] = $gc4;

        // 5. Gift to someone, not yet claimed (ACTIVE)
        $gc5 = GiftCard::create([
            'code' => 'GIFT-' . strtoupper(Str::random(4)) . '-' . strtoupper(Str::random(4)),
            'name' => 'KShs 5,000 Gift Card',
            'slug' => 'gc-' . Str::random(8),
            'original_amount' => 500000,
            'balance' => 500000,
            'currency' => 'KES',
            'status' => 'active',
            'purchaser_user_id' => $purchaser->id,
            'recipient_email' => 'friend@example.com',
            'recipient_user_id' => null,
            'claim_token' => Str::random(64),
            'is_gift' => true,
            'gift_message' => 'Congratulations on your promotion! Celebrate with some fine wine!',
            'activated_at' => now()->subDays(2),
            'expires_at' => now()->addYear(),
        ]);
        $this->createIssueTransaction($gc5, $purchaser);
        $giftCards[] = $gc5;

        // 6. Expired gift card
        $gc6 = GiftCard::create([
            'code' => 'GIFT-' . strtoupper(Str::random(4)) . '-' . strtoupper(Str::random(4)),
            'name' => 'KShs 1,000 Gift Card',
            'slug' => 'gc-' . Str::random(8),
            'original_amount' => 100000,
            'balance' => 0,
            'currency' => 'KES',
            'status' => 'expired',
            'purchaser_user_id' => $purchaser->id,
            'recipient_user_id' => $purchaser->id,
            'is_gift' => false,
            'claimed_at' => now()->subYear(),
            'activated_at' => now()->subYear(),
            'expires_at' => now()->subMonth(),
        ]);
        $this->createIssueTransaction($gc6, $purchaser);
        $this->createExpireTransaction($gc6, 100000);
        $giftCards[] = $gc6;

        // 7. Gift received by second user, partially used
        $gc7 = GiftCard::create([
            'code' => 'GIFT-' . strtoupper(Str::random(4)) . '-' . strtoupper(Str::random(4)),
            'name' => 'KShs 10,000 Gift Card',
            'slug' => 'gc-' . Str::random(8),
            'original_amount' => 1000000,
            'balance' => 650000, // 6,500 remaining
            'currency' => 'KES',
            'status' => 'partially_used',
            'purchaser_user_id' => $users->count() > 2 ? $users[2]->id : $purchaser->id,
            'recipient_email' => $recipient->email,
            'recipient_user_id' => $recipient->id,
            'is_gift' => true,
            'gift_message' => 'Thank you for everything! Enjoy!',
            'claimed_at' => now()->subWeeks(3),
            'activated_at' => now()->subMonth(),
            'expires_at' => now()->addMonths(9),
        ]);
        $this->createIssueTransaction($gc7, $purchaser);
        $this->createRedeemTransaction($gc7, 200000, 800000);
        $this->createRedeemTransaction($gc7, 150000, 650000);
        $giftCards[] = $gc7;

        // 8. Cancelled gift card
        $gc8 = GiftCard::create([
            'code' => 'GIFT-' . strtoupper(Str::random(4)) . '-' . strtoupper(Str::random(4)),
            'name' => 'KShs 500 Gift Card',
            'slug' => 'gc-' . Str::random(8),
            'original_amount' => 50000,
            'balance' => 0,
            'currency' => 'KES',
            'status' => 'cancelled',
            'purchaser_user_id' => $purchaser->id,
            'recipient_user_id' => $purchaser->id,
            'is_gift' => false,
            'claimed_at' => now()->subMonths(2),
            'activated_at' => now()->subMonths(2),
        ]);
        $this->createIssueTransaction($gc8, $purchaser);
        GiftCardTransaction::create([
            'gift_card_id' => $gc8->id,
            'type' => 'admin_adjust',
            'amount' => -50000,
            'balance_after' => 0,
            'note' => 'Gift card cancelled - fraudulent purchase',
            'created_at' => now()->subMonth(),
        ]);
        $giftCards[] = $gc8;

        $this->command->info('Created ' . count($giftCards) . ' sample gift cards with transaction history.');
    }

    private function createIssueTransaction(GiftCard $giftCard, User $purchaser): void
    {
        GiftCardTransaction::create([
            'gift_card_id' => $giftCard->id,
            'type' => 'issue',
            'amount' => $giftCard->original_amount,
            'balance_after' => $giftCard->original_amount,
            'created_by' => $purchaser->id,
            'note' => 'Gift card purchased',
            'created_at' => $giftCard->activated_at ?? now(),
        ]);
    }

    private function createRedeemTransaction(GiftCard $giftCard, int $amount, int $balanceAfter): void
    {
        GiftCardTransaction::create([
            'gift_card_id' => $giftCard->id,
            'type' => 'redeem',
            'amount' => -$amount,
            'balance_after' => $balanceAfter,
            'note' => 'Redeemed on order',
            'created_at' => now()->subDays(rand(1, 30)),
        ]);
    }

    private function createExpireTransaction(GiftCard $giftCard, int $amount): void
    {
        GiftCardTransaction::create([
            'gift_card_id' => $giftCard->id,
            'type' => 'expire',
            'amount' => -$amount,
            'balance_after' => 0,
            'note' => 'Gift card expired',
            'created_at' => $giftCard->expires_at,
        ]);
    }
}
