<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('reservation_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->string('type')->default('string'); // string, integer, boolean, json
            $table->string('group')->default('general'); // general, hours, capacity, notifications
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // Insert default settings
        $settings = [
            // General settings
            ['key' => 'reservations_enabled', 'value' => '1', 'type' => 'boolean', 'group' => 'general', 'description' => 'Enable/disable the reservation system'],
            ['key' => 'min_advance_hours', 'value' => '2', 'type' => 'integer', 'group' => 'general', 'description' => 'Minimum hours in advance for booking'],
            ['key' => 'max_advance_days', 'value' => '30', 'type' => 'integer', 'group' => 'general', 'description' => 'Maximum days in advance for booking'],
            ['key' => 'slot_duration_minutes', 'value' => '120', 'type' => 'integer', 'group' => 'general', 'description' => 'Duration of each time slot in minutes'],
            ['key' => 'buffer_time_minutes', 'value' => '15', 'type' => 'integer', 'group' => 'general', 'description' => 'Buffer time between slots for table preparation'],
            ['key' => 'auto_confirm', 'value' => '0', 'type' => 'boolean', 'group' => 'general', 'description' => 'Automatically confirm reservations'],
            
            // Operating hours (JSON format for each day)
            ['key' => 'operating_hours', 'value' => json_encode([
                'monday' => ['open' => '10:00', 'close' => '22:00', 'is_open' => true],
                'tuesday' => ['open' => '10:00', 'close' => '22:00', 'is_open' => true],
                'wednesday' => ['open' => '10:00', 'close' => '22:00', 'is_open' => true],
                'thursday' => ['open' => '10:00', 'close' => '22:00', 'is_open' => true],
                'friday' => ['open' => '10:00', 'close' => '23:00', 'is_open' => true],
                'saturday' => ['open' => '10:00', 'close' => '23:00', 'is_open' => true],
                'sunday' => ['open' => '12:00', 'close' => '20:00', 'is_open' => true],
            ]), 'type' => 'json', 'group' => 'hours', 'description' => 'Operating hours for each day of the week'],
            
            // Capacity settings
            ['key' => 'max_guests_per_reservation', 'value' => '20', 'type' => 'integer', 'group' => 'capacity', 'description' => 'Maximum guests per single reservation'],
            ['key' => 'min_guests_per_reservation', 'value' => '1', 'type' => 'integer', 'group' => 'capacity', 'description' => 'Minimum guests per reservation'],
            
            // Notification settings
            ['key' => 'send_confirmation_email', 'value' => '1', 'type' => 'boolean', 'group' => 'notifications', 'description' => 'Send confirmation email to customer'],
            ['key' => 'send_reminder_email', 'value' => '1', 'type' => 'boolean', 'group' => 'notifications', 'description' => 'Send reminder email before reservation'],
            ['key' => 'reminder_hours_before', 'value' => '24', 'type' => 'integer', 'group' => 'notifications', 'description' => 'Hours before reservation to send reminder'],
            ['key' => 'admin_notification_email', 'value' => '', 'type' => 'string', 'group' => 'notifications', 'description' => 'Email address for admin notifications'],
            
            // CAPTCHA settings
            ['key' => 'captcha_enabled', 'value' => '1', 'type' => 'boolean', 'group' => 'security', 'description' => 'Enable CAPTCHA for reservation form'],
            ['key' => 'recaptcha_site_key', 'value' => '', 'type' => 'string', 'group' => 'security', 'description' => 'Google reCAPTCHA v3 site key'],
            ['key' => 'recaptcha_secret_key', 'value' => '', 'type' => 'string', 'group' => 'security', 'description' => 'Google reCAPTCHA v3 secret key'],
            ['key' => 'recaptcha_min_score', 'value' => '0.5', 'type' => 'string', 'group' => 'security', 'description' => 'Minimum reCAPTCHA score to accept (0.0 - 1.0)'],
        ];

        foreach ($settings as $setting) {
            \DB::table('reservation_settings')->insert(array_merge($setting, [
                'created_at' => now(),
                'updated_at' => now(),
            ]));
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reservation_settings');
    }
};
