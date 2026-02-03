<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class OrderStatusUpdate extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public Order $order,
        public string $previousStatus
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Order #{$this->order->order_number} - Status Update: {$this->order->status_label}",
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.orders.status-update',
            with: [
                'order' => $this->order,
                'previousStatus' => $this->previousStatus,
                'orderUrl' => url("/orders/{$this->order->id}"),
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
