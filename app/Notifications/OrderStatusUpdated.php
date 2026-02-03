<?php

namespace App\Notifications;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class OrderStatusUpdated extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Order $order,
        public string $previousStatus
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
            ->where('notification_type', 'order_status')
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
        return (new MailMessage)
            ->subject("Order #{$this->order->order_number} - Status Update: {$this->order->status_label}")
            ->markdown('emails.orders.status-update', [
                'order' => $this->order,
                'previousStatus' => $this->previousStatus,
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
            'type' => 'order_status_update',
            'title' => 'Order Status Updated',
            'message' => "Order #{$this->order->order_number} status changed from {$this->previousStatus} to {$this->order->status_label}",
            'order_id' => $this->order->id,
            'order_number' => $this->order->order_number,
            'previous_status' => $this->previousStatus,
            'new_status' => $this->order->status->value,
            'new_status_label' => $this->order->status_label,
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
