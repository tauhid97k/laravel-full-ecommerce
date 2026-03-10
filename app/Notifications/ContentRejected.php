<?php

namespace App\Notifications;

use App\Models\Product;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ContentRejected extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Product $product,
        public ?string $reason = null
    ) {}

    /**
     * Get the notification's delivery channels.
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
        $mail = (new MailMessage)
            ->subject("Your product has been rejected")
            ->line("Your product \"{$this->product->name}\" has been rejected and is not approved for publication.");

        if ($this->reason) {
            $mail->line("**Reason:** {$this->reason}");
        }

        $mail->action('View Product', url("/dashboard/products/{$this->product->slug}"))
            ->line('You can edit your product and resubmit it for approval.');

        return $mail;
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'content_rejected',
            'title' => 'Product Rejected',
            'message' => "Your product \"{$this->product->name}\" has been rejected",
            'product_id' => $this->product->id,
            'product_name' => $this->product->name,
            'product_slug' => $this->product->slug,
            'reason' => $this->reason,
            'action_url' => "/dashboard/products/{$this->product->slug}",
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
