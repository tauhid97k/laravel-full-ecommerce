<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class TestEmailCommand extends Command
{
    protected $signature = 'mail:test {email?}';
    protected $description = 'Test email sending functionality';

    public function handle(): int
    {
        $email = $this->argument('email') ?? 'tech@waywise.pro';
        
        $this->info("Testing email to: {$email}");
        $this->info("Mail driver: " . config('mail.default'));
        $this->info("SMTP Host: " . config('mail.mailers.smtp.host'));
        $this->info("SMTP Port: " . config('mail.mailers.smtp.port'));
        $this->info("SMTP Encryption: " . config('mail.mailers.smtp.encryption'));
        $this->info("From: " . config('mail.from.address'));
        
        try {
            Mail::raw('This is a test email from Laravel Wineshop. If you receive this, email is working!', function ($message) use ($email) {
                $message->to($email)
                    ->subject('Test Email - ' . now()->format('Y-m-d H:i:s'));
            });
            
            $this->info('✓ Email sent successfully!');
            return Command::SUCCESS;
        } catch (\Exception $e) {
            $this->error('✗ Email failed: ' . $e->getMessage());
            $this->error('Full error: ' . $e->getTraceAsString());
            return Command::FAILURE;
        }
    }
}
