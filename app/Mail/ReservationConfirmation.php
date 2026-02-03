<?php

namespace App\Mail;

use App\Models\TableReservation;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ReservationConfirmation extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public TableReservation $reservation
    ) {}

    public function envelope(): Envelope
    {
        $status = $this->reservation->status === 'confirmed' ? 'Confirmed' : 'Received';
        return new Envelope(
            subject: "Reservation {$status} - #{$this->reservation->reservation_number}",
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.reservations.confirmation',
            with: [
                'reservation' => $this->reservation,
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
