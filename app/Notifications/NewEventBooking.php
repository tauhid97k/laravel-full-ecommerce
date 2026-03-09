<?php

namespace App\Notifications;

use App\Models\EventBooking;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NewEventBooking extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public EventBooking $booking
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
        $this->booking->load('event');
        $event = $this->booking->event;
        $guestName = $this->booking->first_name . ' ' . $this->booking->last_name;
        $eventDate = $event->start_date?->format('M j, Y') ?? 'TBA';
        
        return (new MailMessage)
            ->subject("New Event Booking - #{$this->booking->booking_number}")
            ->greeting('New Event Booking Received!')
            ->line("A new event booking has been placed.")
            ->line("**Booking #:** {$this->booking->booking_number}")
            ->line("**Event:** {$event->title}")
            ->line("**Date:** {$eventDate}")
            ->line("**Guest:** {$guestName}")
            ->line("**Email:** {$this->booking->email}")
            ->line("**Phone:** {$this->booking->phone}")
            ->line("**Tickets:** {$this->booking->number_of_tickets}")
            ->line("**Total:** {$this->booking->formatted_total_price}")
            ->line("**Status:** {$this->booking->status}")
            ->when($this->booking->special_notes, fn ($mail) => $mail->line("**Notes:** {$this->booking->special_notes}"))
            ->action('View Booking', url("/management/events/{$event->id}/bookings/{$this->booking->id}"))
            ->line('Please review this booking.');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $this->booking->load('event');
        $guestName = $this->booking->first_name . ' ' . $this->booking->last_name;
        
        return [
            'type' => 'new_event_booking',
            'title' => 'New Event Booking',
            'message' => "New booking #{$this->booking->booking_number} for {$this->booking->event->title} from {$guestName}",
            'booking_id' => $this->booking->id,
            'booking_number' => $this->booking->booking_number,
            'event_id' => $this->booking->event_id,
            'event_title' => $this->booking->event->title,
            'guest_name' => $guestName,
            'tickets' => $this->booking->number_of_tickets,
            'action_url' => "/management/events/{$this->booking->event_id}/bookings/{$this->booking->id}",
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
