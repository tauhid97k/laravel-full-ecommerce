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
        Schema::create('shipping_zones', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // e.g., "Nairobi", "Mombasa", "Countrywide"
            $table->string('country')->default('Kenya');
            $table->json('cities')->nullable(); // Array of cities covered
            $table->json('areas')->nullable(); // Array of specific areas/neighborhoods
            $table->unsignedInteger('charge')->default(0); // Shipping charge in cents
            $table->unsignedInteger('free_shipping_threshold')->nullable(); // Minimum order amount for free shipping (in cents)
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->text('description')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('shipping_zones');
    }
};
