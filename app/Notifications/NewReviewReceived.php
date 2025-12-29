<?php

namespace App\Notifications;

use App\Models\ProductReview;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NewReviewReceived extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public ProductReview $review
    ) {}

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'broadcast'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $productName = $this->review->product?->name ?? 'your product';
        
        return (new MailMessage)
            ->subject("New Review for {$productName}")
            ->line("Your product \"{$productName}\" received a {$this->review->rating}-star review.")
            ->line($this->review->review ? "Review: \"{$this->review->review}\"" : '')
            ->action('View Review', url("/dashboard/product-reviews"))
            ->line('Thank you for using our platform!');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $productName = $this->review->product?->name ?? 'Unknown Product';
        
        return [
            'type' => 'new_review',
            'title' => 'New Product Review',
            'message' => "New {$this->review->rating}-star review for \"{$productName}\"",
            'review_id' => $this->review->id,
            'product_id' => $this->review->product_id,
            'product_name' => $productName,
            'rating' => $this->review->rating,
            'review_text' => $this->review->review,
            'reviewer_name' => $this->review->user?->name ?? 'Anonymous',
            'action_url' => "/dashboard/product-reviews",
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
