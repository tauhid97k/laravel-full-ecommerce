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
        Schema::table('homepage_offers', function (Blueprint $table) {
            $table->enum('offer_type', ['discount', 'delivery', 'promo'])->default('promo')->after('icon');
            $table->integer('discount_percent')->nullable()->after('offer_type');
            $table->integer('order_number')->nullable()->after('discount_percent');
            $table->decimal('min_order_amount', 10, 2)->nullable()->after('order_number');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('homepage_offers', function (Blueprint $table) {
            $table->dropColumn(['offer_type', 'discount_percent', 'order_number', 'min_order_amount']);
        });
    }
};
