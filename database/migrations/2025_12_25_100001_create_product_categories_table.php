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
        // This table is created by create_category_product_table migration
        // This migration file exists for compatibility but doesn't need to do anything
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Nothing to drop here
    }
};

