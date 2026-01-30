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
        Schema::create('homepage_offers', function (Blueprint $table) {
            $table->id();
            $table->string('icon')->default('Gift'); // Gift, Truck, Wine, Percent, Tag, Sparkles, etc.
            $table->string('main_text'); // e.g., "Buy 1 Get 2nd"
            $table->string('promo_text'); // e.g., "50% Off"
            $table->string('link')->nullable(); // Optional link
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('homepage_offers');
    }
};
