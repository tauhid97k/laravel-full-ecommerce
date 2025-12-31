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
        Schema::create('table_reservations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete(); // Can be guest reservation
            $table->string('reservation_number')->unique(); // RES-YYYYMMDD-XXXXX
            $table->string('first_name');
            $table->string('last_name');
            $table->string('email');
            $table->string('phone');
            
            // Reservation details
            $table->date('reservation_date');
            $table->time('reservation_time');
            $table->unsignedInteger('number_of_guests');
            $table->text('special_notes')->nullable();
            
            // Deposit amount (stored in cents)
            $table->unsignedBigInteger('deposit_amount')->default(0);
            
            // Status
            $table->enum('status', [
                'pending',      // Reservation made, awaiting confirmation
                'confirmed',    // Confirmed by admin
                'cancelled',    // Cancelled
                'completed',   // Event attended, deposit deducted
                'no_show',      // User didn't show up
            ])->default('pending');
            
            // Payment
            $table->enum('payment_status', ['unpaid', 'paid', 'refunded'])->default('unpaid');
            $table->string('payment_method')->nullable();
            $table->text('payment_note')->nullable();
            
            // Order reference (if reservation was part of an order)
            $table->foreignId('order_id')->nullable()->constrained()->nullOnDelete();
            
            // Admin notes
            $table->text('admin_notes')->nullable();
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            
            $table->timestamps();
            $table->softDeletes();
            
            // Performance indexes
            $table->index('user_id');
            $table->index('reservation_number');
            $table->index('reservation_date');
            $table->index('status');
            $table->index('payment_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('table_reservations');
    }
};
