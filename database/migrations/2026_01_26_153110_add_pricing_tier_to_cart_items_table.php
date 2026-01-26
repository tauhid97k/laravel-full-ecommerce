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
        Schema::table('cart_items', function (Blueprint $table) {
            $table->string('pricing_tier')->default('regular')->after('event_id');
            $table->index('pricing_tier');
        });

        Schema::table('cart_items', function (Blueprint $table) {
            $table->dropUnique('cart_items_cart_event_unique');
            $table->unique(['cart_id', 'event_id', 'pricing_tier'], 'cart_items_cart_event_tier_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('cart_items', function (Blueprint $table) {
            $table->dropUnique('cart_items_cart_event_tier_unique');
            $table->unique(['cart_id', 'event_id'], 'cart_items_cart_event_unique');

            $table->dropIndex(['pricing_tier']);
            $table->dropColumn('pricing_tier');
        });
    }
};
