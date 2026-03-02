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
        Schema::create('gift_cards', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('code', 32)->unique();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->unsignedBigInteger('original_amount'); // In cents/paisa
            $table->unsignedBigInteger('balance'); // In cents/paisa
            $table->string('currency', 3)->default('KES');
            $table->enum('status', [
                'pending',
                'active',
                'claimed',
                'partially_used',
                'fully_used',
                'expired',
                'cancelled'
            ])->default('pending');

            // Ownership
            $table->foreignId('purchaser_user_id')->constrained('users')->cascadeOnDelete();
            $table->string('recipient_email')->nullable();
            $table->foreignId('recipient_user_id')->nullable()->constrained('users')->nullOnDelete();

            // Claim
            $table->string('claim_token', 64)->nullable()->unique();
            $table->timestamp('claimed_at')->nullable();

            // Gift message
            $table->string('gift_message')->nullable();
            $table->boolean('is_gift')->default(false);

            // Other
            $table->timestamp('expires_at')->nullable();
            $table->timestamp('activated_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            // Performance indexes
            $table->index('code');
            $table->index('status');
            $table->index('purchaser_user_id');
            $table->index('recipient_user_id');
            $table->index('recipient_email');
            $table->index('claim_token');
            $table->index('expires_at');
            $table->index(['status', 'recipient_user_id']);
            $table->index(['status', 'balance']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('gift_cards');
    }
};
