<?php

namespace App\Console\Commands;

use App\Mail\OrderConfirmation as OrderConfirmationMail;
use App\Mail\OrderStatusUpdate as OrderStatusUpdateMail;
use App\Mail\ReservationConfirmation as ReservationConfirmationMail;
use App\Models\Order;
use App\Models\TableReservation;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class TestMailCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'mail:test {email : The email address to send the test to} {--type=simple : Type of email to send (simple, order, order-status, reservation)}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send a test email to verify SMTP configuration and email templates';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $email = $this->argument('email');
        $type = $this->option('type');

        $this->info("Sending {$type} test email to: {$email}");

        try {
            switch ($type) {
                case 'order':
                    $order = Order::with('items')->latest()->first();
                    if (!$order) {
                        $this->error('No orders found in the database.');
                        return Command::FAILURE;
                    }
                    Mail::to($email)->send(new OrderConfirmationMail($order));
                    $this->info("✓ Order confirmation email sent for order #{$order->order_number}");
                    break;

                case 'order-status':
                    $order = Order::latest()->first();
                    if (!$order) {
                        $this->error('No orders found in the database.');
                        return Command::FAILURE;
                    }
                    Mail::to($email)->send(new OrderStatusUpdateMail($order, 'Pending'));
                    $this->info("✓ Order status update email sent for order #{$order->order_number}");
                    break;

                case 'reservation':
                    $reservation = TableReservation::latest()->first();
                    if (!$reservation) {
                        $this->error('No reservations found in the database.');
                        return Command::FAILURE;
                    }
                    Mail::to($email)->send(new ReservationConfirmationMail($reservation));
                    $this->info("✓ Reservation confirmation email sent for #{$reservation->reservation_number}");
                    break;

                default:
                    Mail::raw('This is a test email from your Laravel application. If you received this, your SMTP configuration is working!', function ($message) use ($email) {
                        $message->to($email)
                            ->subject('SMTP Test - ' . config('app.name'));
                    });
                    $this->info('✓ Simple test email sent successfully!');
                    break;
            }

            $this->info('Check your inbox (and spam folder) for the test email.');

            return Command::SUCCESS;
        } catch (\Exception $e) {
            $this->error('✗ Failed to send email!');
            $this->error('Error: ' . $e->getMessage());

            return Command::FAILURE;
        }
    }
}
