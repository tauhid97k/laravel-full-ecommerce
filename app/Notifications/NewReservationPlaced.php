<?php

namespace App\Notifications;

use App\Models\TableReservation;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NewReservationPlaced extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public TableReservation $reservation
    ) {}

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
        $guestName = $this->reservation->first_name . ' ' . $this->reservation->last_name;
        $date = $this->reservation->reservation_date->format('M j, Y');
        $time = $this->reservation->formatted_time_slot ?? $this->reservation->slot_start_time;
        
        return (new MailMessage)
            ->subject("New Reservation - #{$this->reservation->reservation_number}")
            ->greeting('New Table Reservation!')
            ->line("A new reservation has been placed.")
            ->line("**Reservation #:** {$this->reservation->reservation_number}")
            ->line("**Guest:** {$guestName}")
            ->line("**Email:** {$this->reservation->email}")
            ->line("**Phone:** {$this->reservation->phone}")
            ->line("**Date:** {$date}")
            ->line("**Time:** {$time}")
            ->line("**Guests:** {$this->reservation->number_of_guests}")
            ->when($this->reservation->occasion, fn ($mail) => $mail->line("**Occasion:** {$this->reservation->occasion}"))
            ->when($this->reservation->special_notes, fn ($mail) => $mail->line("**Notes:** {$this->reservation->special_notes}"))
            ->action('View Reservation', url("/management/reservations/{$this->reservation->id}"))
            ->line('Please review and manage this reservation.');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $guestName = $this->reservation->first_name . ' ' . $this->reservation->last_name;
        
        return [
            'type' => 'new_reservation',
            'title' => 'New Reservation',
            'message' => "New reservation #{$this->reservation->reservation_number} from {$guestName} for {$this->reservation->reservation_date->format('M j, Y')}",
            'reservation_id' => $this->reservation->id,
            'reservation_number' => $this->reservation->reservation_number,
            'guest_name' => $guestName,
            'reservation_date' => $this->reservation->reservation_date->format('Y-m-d'),
            'guests' => $this->reservation->number_of_guests,
            'action_url' => "/management/reservations/{$this->reservation->id}",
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
