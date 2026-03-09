<?php

namespace App\Notifications;

use App\Models\GiftCard;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NewGiftCardPurchased extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public GiftCard $giftCard
    ) {
        $this->afterCommit = true;
    }

    /**
     * Get the notification's delivery channels.
     * Admin notifications always include mail.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'mail', 'broadcast'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $purchaserName = $this->giftCard->purchaser?->name ?? 'Guest';
        $amount = number_format($this->giftCard->original_amount) . ' ' . $this->giftCard->currency;
        $type = $this->giftCard->is_gift ? 'Gift Card (Gift)' : 'Gift Card (Self-use)';
        
        $mail = (new MailMessage)
            ->subject("New Gift Card Purchased - {$amount}")
            ->greeting('New Gift Card Purchase!')
            ->line("A new gift card has been purchased.")
            ->line("**Code:** {$this->giftCard->code}")
            ->line("**Amount:** {$amount}")
            ->line("**Type:** {$type}")
            ->line("**Purchased By:** {$purchaserName}");
        
        if ($this->giftCard->is_gift && $this->giftCard->recipient_email) {
            $mail->line("**Recipient Email:** {$this->giftCard->recipient_email}");
        }
        
        return $mail
            ->action('View Gift Card', url("/management/gift-cards/{$this->giftCard->id}"))
            ->line('Please review this gift card purchase.');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $purchaserName = $this->giftCard->purchaser?->name ?? 'Guest';
        $amount = number_format($this->giftCard->original_amount) . ' ' . $this->giftCard->currency;
        
        return [
            'type' => 'new_gift_card_purchase',
            'title' => 'New Gift Card Purchased',
            'message' => "New gift card ({$amount}) purchased by {$purchaserName}",
            'gift_card_id' => $this->giftCard->id,
            'gift_card_code' => $this->giftCard->code,
            'amount' => $this->giftCard->original_amount,
            'currency' => $this->giftCard->currency,
            'is_gift' => $this->giftCard->is_gift,
            'purchaser_name' => $purchaserName,
            'action_url' => "/management/gift-cards/{$this->giftCard->id}",
        ];
    }

    /**
     * Get the broadcastable representation of the notification.
     */
    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        return new BroadcastMessage($this->toArray($notifiable));
    }
}
