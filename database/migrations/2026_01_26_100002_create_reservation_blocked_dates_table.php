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
        Schema::create('reservation_blocked_dates', function (Blueprint $table) {
            $table->id();
            $table->date('blocked_date');
            $table->string('reason')->nullable(); // e.g., "Holiday", "Maintenance", "Private Event"
            $table->boolean('is_full_day')->default(true);
            $table->time('blocked_from')->nullable(); // If not full day, block from this time
            $table->time('blocked_until')->nullable(); // If not full day, block until this time
            $table->timestamps();

            $table->unique('blocked_date');
            $table->index('blocked_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reservation_blocked_dates');
    }
};
