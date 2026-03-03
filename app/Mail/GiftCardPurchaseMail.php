<?php

namespace App\Mail;

use App\Models\GiftCard;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class GiftCardPurchaseMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public GiftCard $giftCard
    ) {
        $this->afterCommit = true;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->giftCard->is_gift
                ? "Your Gift Card Has Been Sent! 🎁"
                : "Your Gift Card Purchase Confirmation",
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.gift-cards.purchase',
            with: [
                'giftCard' => $this->giftCard,
                'viewUrl' => url("/account/gifting/{$this->giftCard->id}"),
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
