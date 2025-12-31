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
        Schema::create('event_bookings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete(); // Can be guest booking
            $table->string('booking_number')->unique(); // BOOK-YYYYMMDD-XXXXX
            
            // Attendee details
            $table->string('first_name');
            $table->string('last_name');
            $table->string('email');
            $table->string('phone');
            
            // Booking details
            $table->unsignedInteger('number_of_tickets');
            $table->unsignedBigInteger('total_price'); // Total in cents (tickets * price_per_ticket)
            
            // Status
            $table->enum('status', [
                'pending',      // Booking made, awaiting payment
                'confirmed',    // Payment confirmed
                'cancelled',    // Cancelled
                'attended',     // Event attended
                'no_show',      // Didn't attend
            ])->default('pending');
            
            // Payment
            $table->enum('payment_status', ['unpaid', 'paid', 'refunded'])->default('unpaid');
            $table->string('payment_method')->nullable();
            $table->text('payment_note')->nullable();
            
            // Order reference (if booking was part of an order)
            $table->foreignId('order_id')->nullable()->constrained()->nullOnDelete();
            
            // Special notes
            $table->text('special_notes')->nullable();
            $table->text('admin_notes')->nullable();
            
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->timestamp('attended_at')->nullable();
            
            $table->timestamps();
            $table->softDeletes();
            
            // Performance indexes
            $table->index('event_id');
            $table->index('user_id');
            $table->index('booking_number');
            $table->index('status');
            $table->index('payment_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('event_bookings');
    }
};
