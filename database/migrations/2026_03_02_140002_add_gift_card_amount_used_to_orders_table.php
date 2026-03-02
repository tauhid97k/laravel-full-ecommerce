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
        Schema::table('orders', function (Blueprint $table) {
            $table->unsignedBigInteger('gift_card_amount_used')->default(0)->after('total');
            $table->uuid('gift_card_id')->nullable()->after('gift_card_amount_used');

            $table->index('gift_card_amount_used');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropIndex(['gift_card_amount_used']);
            $table->dropColumn(['gift_card_amount_used', 'gift_card_id']);
        });
    }
};
