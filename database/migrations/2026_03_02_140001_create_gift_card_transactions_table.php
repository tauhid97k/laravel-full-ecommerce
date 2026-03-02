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
        Schema::create('gift_card_transactions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('gift_card_id');
            $table->enum('type', [
                'issue',
                'redeem',
                'refund_redeem',
                'expire',
                'admin_adjust'
            ]);
            $table->bigInteger('amount'); // Can be positive or negative
            $table->bigInteger('balance_after'); // Balance after this transaction
            $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('note')->nullable();
            $table->timestamps();

            // Foreign key
            $table->foreign('gift_card_id')
                ->references('id')
                ->on('gift_cards')
                ->cascadeOnDelete();

            // Performance indexes
            $table->index('gift_card_id');
            $table->index('type');
            $table->index('order_id');
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('gift_card_transactions');
    }
};
