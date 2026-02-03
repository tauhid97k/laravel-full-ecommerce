<?php

namespace App\Notifications;

use App\Models\Order;
use App\Models\NotificationSetting;
use App\Services\NotificationService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class OrderConfirmation extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Order $order
    ) {}

    /**
     * Get the notification's delivery channels based on user preferences.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        $channels = ['database'];
        
        // Check user's notification preferences
        $setting = $notifiable->notificationSettings()
            ->where('notification_type', 'order_confirmation')
            ->first();

        if ($setting && $setting->is_enabled) {
            $userChannels = $setting->channels ?? ['database'];
            
            if (in_array('mail', $userChannels)) {
                $channels[] = 'mail';
            }
            if (in_array('broadcast', $userChannels)) {
                $channels[] = 'broadcast';
            }
        } else {
            // Default: send email if no preference set
            $channels[] = 'mail';
        }

        return array_unique($channels);
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $this->order->load('items');
        
        return (new MailMessage)
            ->subject("Order Confirmation - #{$this->order->order_number}")
            ->markdown('emails.orders.confirmation', [
                'order' => $this->order,
                'orderUrl' => url("/orders/{$this->order->id}"),
            ]);
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'order_confirmation',
            'title' => 'Order Confirmed',
            'message' => "Your order #{$this->order->order_number} has been received. Total: {$this->order->formatted_total}",
            'order_id' => $this->order->id,
            'order_number' => $this->order->order_number,
            'total' => $this->order->total,
            'formatted_total' => $this->order->formatted_total,
            'action_url' => "/orders/{$this->order->id}",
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
