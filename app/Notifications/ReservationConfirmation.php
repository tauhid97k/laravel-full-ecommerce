<?php

namespace App\Notifications;

use App\Models\TableReservation;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ReservationConfirmation extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public TableReservation $reservation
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
            ->where('notification_type', 'reservation_confirmation')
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
        $status = $this->reservation->status === 'confirmed' ? 'Confirmed' : 'Received';
        
        return (new MailMessage)
            ->subject("Reservation {$status} - #{$this->reservation->reservation_number}")
            ->markdown('emails.reservations.confirmation', [
                'reservation' => $this->reservation,
            ]);
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $status = $this->reservation->status === 'confirmed' ? 'confirmed' : 'received';
        
        return [
            'type' => 'reservation_confirmation',
            'title' => 'Reservation ' . ucfirst($status),
            'message' => "Your reservation #{$this->reservation->reservation_number} for {$this->reservation->reservation_date->format('M j, Y')} at {$this->reservation->formatted_time_slot} has been {$status}.",
            'reservation_id' => $this->reservation->id,
            'reservation_number' => $this->reservation->reservation_number,
            'reservation_date' => $this->reservation->reservation_date->format('Y-m-d'),
            'time_slot' => $this->reservation->formatted_time_slot,
            'guests' => $this->reservation->number_of_guests,
            'status' => $this->reservation->status,
            'action_url' => "/dashboard/reservations/{$this->reservation->id}",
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
