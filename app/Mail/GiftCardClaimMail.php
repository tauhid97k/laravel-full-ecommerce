<?php

namespace App\Mail;

use App\Models\GiftCard;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class GiftCardClaimMail extends Mailable implements ShouldQueue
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
            subject: "🎁 You've Received a Gift Card!",
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.gift-cards.claim',
            with: [
                'giftCard' => $this->giftCard,
                'claimUrl' => url("/claim-gift?token={$this->giftCard->claim_token}"),
                'senderName' => $this->giftCard->purchaser?->name ?? 'Someone special',
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
