<?php

namespace App\Notifications;

use App\Models\EventBooking;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class EventBookingConfirmation extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public EventBooking $booking
    ) {
        $this->afterCommit = true;
    }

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
        $this->booking->load('event');
        $event = $this->booking->event;
        $eventDate = $event->start_date?->format('M j, Y') ?? 'TBA';
        $eventTime = $event->start_time ?? 'TBA';
        
        return (new MailMessage)
            ->subject("Event Booking Confirmation - #{$this->booking->booking_number}")
            ->greeting('Your Event Booking is Confirmed!')
            ->line("Thank you for your booking. Here are your details:")
            ->line("**Booking #:** {$this->booking->booking_number}")
            ->line("**Event:** {$event->title}")
            ->line("**Date:** {$eventDate}")
            ->line("**Time:** {$eventTime}")
            ->line("**Tickets:** {$this->booking->number_of_tickets}")
            ->line("**Total:** {$this->booking->formatted_total_price}")
            ->when($event->venue, fn ($mail) => $mail->line("**Venue:** {$event->venue}"))
            ->action('View Booking', url("/account/event-bookings/{$this->booking->id}"))
            ->line('We look forward to seeing you at the event!');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $this->booking->load('event');
        
        return [
            'type' => 'event_booking_confirmation',
            'title' => 'Event Booking Confirmed',
            'message' => "Your booking #{$this->booking->booking_number} for {$this->booking->event->title} has been confirmed.",
            'booking_id' => $this->booking->id,
            'booking_number' => $this->booking->booking_number,
            'event_id' => $this->booking->event_id,
            'event_title' => $this->booking->event->title,
            'tickets' => $this->booking->number_of_tickets,
            'action_url' => "/account/event-bookings/{$this->booking->id}",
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
