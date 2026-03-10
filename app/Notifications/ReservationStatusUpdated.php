<?php

namespace App\Notifications;

use App\Models\TableReservation;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ReservationStatusUpdated extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public TableReservation $reservation,
        public string $previousStatus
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
        $status = ucfirst($this->reservation->status);
        $date = $this->reservation->reservation_date->format('M j, Y');
        $time = $this->reservation->formatted_time_slot ?? $this->reservation->slot_start_time;

        $mail = (new MailMessage)
            ->subject("Reservation #{$this->reservation->reservation_number} - Status Updated: {$status}")
            ->greeting("Hello {$this->reservation->first_name},")
            ->line("Your reservation status has been updated.");

        $mail->line("**Reservation #:** {$this->reservation->reservation_number}");
        $mail->line("**Date:** {$date}");
        $mail->line("**Time:** {$time}");
        $mail->line("**Guests:** {$this->reservation->number_of_guests}");
        $mail->line("**Status:** {$status}");

        // Add status-specific message
        match ($this->reservation->status) {
            'confirmed' => $mail->line('Your reservation has been confirmed. We look forward to hosting you!'),
            'cancelled' => $mail->line($this->reservation->cancellation_reason
                ? "Reason: {$this->reservation->cancellation_reason}"
                : 'Your reservation has been cancelled.'),
            'completed' => $mail->line('Thank you for visiting! Your reservation has been marked as completed.'),
            'no_show' => $mail->line('You did not attend your reservation. Please contact us if you need to reschedule.'),
            default => $mail->line("Your reservation status is now: {$status}"),
        };

        if ($this->reservation->table) {
            $mail->line("**Table:** {$this->reservation->table->name}");
        }

        $mail->action('View Reservation', url("/dashboard/reservations/{$this->reservation->id}"))
            ->line('If you have any questions, please contact us.');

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
            'type' => 'reservation_status_updated',
            'title' => 'Reservation Status Updated',
            'message' => "Your reservation #{$this->reservation->reservation_number} status changed from {$this->previousStatus} to {$this->reservation->status}",
            'reservation_id' => $this->reservation->id,
            'reservation_number' => $this->reservation->reservation_number,
            'previous_status' => $this->previousStatus,
            'new_status' => $this->reservation->status,
            'reservation_date' => $this->reservation->reservation_date->format('Y-m-d'),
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
