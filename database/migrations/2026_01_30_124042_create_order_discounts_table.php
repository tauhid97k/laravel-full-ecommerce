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
        Schema::create('order_discounts', function (Blueprint $table) {
            $table->id();
            $table->integer('order_number')->unique(); // 1st order, 2nd order, etc.
            $table->decimal('discount_percentage', 5, 2)->default(0); // e.g., 10.00 for 10%
            $table->string('title')->nullable(); // e.g., "First Order Discount"
            $table->string('description')->nullable(); // e.g., "Get 10% off on your first order"
            $table->string('icon')->nullable(); // Icon name for display
            $table->string('color')->nullable(); // Color for card display
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // Add settings for offers section visibility
        Schema::table('cms_settings', function (Blueprint $table) {
            // Settings will be added via seeder
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('order_discounts');
    }
};
