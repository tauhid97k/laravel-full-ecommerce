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
            // Make product_id nullable
            $table->foreignId('product_id')->nullable()->change();
            
            // Add event_id column
            $table->foreignId('event_id')->nullable()->after('product_id')->constrained()->cascadeOnDelete();
            
            // Update unique constraint to allow either product or event
            $table->dropUnique(['cart_id', 'product_id']);
            
            // Add indexes
            $table->index('event_id');
        });
        
        // Add new unique constraint for events
        Schema::table('cart_items', function (Blueprint $table) {
            $table->unique(['cart_id', 'product_id'], 'cart_items_cart_product_unique');
            $table->unique(['cart_id', 'event_id'], 'cart_items_cart_event_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('cart_items', function (Blueprint $table) {
            $table->dropUnique('cart_items_cart_product_unique');
            $table->dropUnique('cart_items_cart_event_unique');
            $table->dropForeign(['event_id']);
            $table->dropColumn('event_id');
            $table->foreignId('product_id')->nullable(false)->change();
            $table->unique(['cart_id', 'product_id']);
        });
    }
};
