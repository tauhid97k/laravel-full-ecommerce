<?php

namespace App\Mail;

use App\Models\TableReservation;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ReservationStatusUpdateMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public TableReservation $reservation,
        public string $previousStatus
    ) {}

    public function envelope(): Envelope
    {
        $status = ucfirst($this->reservation->status);
        return new Envelope(
            subject: "Reservation #{$this->reservation->reservation_number} - Status Updated: {$status}",
        );
    }

    public function content(): Content
    {
        $status = ucfirst($this->reservation->status);
        $date = $this->reservation->reservation_date->format('M j, Y');
        $time = $this->reservation->formatted_time_slot ?? $this->reservation->slot_start_time;

        return new Content(
            markdown: 'emails.reservations.status-update',
            with: [
                'reservation' => $this->reservation,
                'previousStatus' => $this->previousStatus,
                'status' => $status,
                'date' => $date,
                'time' => $time,
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
