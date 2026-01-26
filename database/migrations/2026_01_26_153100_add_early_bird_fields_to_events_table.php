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
        Schema::table('events', function (Blueprint $table) {
            $table->string('early_bird_type')->nullable()->after('price_per_ticket');
            $table->unsignedBigInteger('early_bird_price')->nullable()->after('early_bird_type');
            $table->date('early_bird_ends_at')->nullable()->after('early_bird_price');
            $table->unsignedInteger('early_bird_ticket_limit')->nullable()->after('early_bird_ends_at');

            $table->index('early_bird_type');
            $table->index('early_bird_ends_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropIndex(['early_bird_type']);
            $table->dropIndex(['early_bird_ends_at']);

            $table->dropColumn([
                'early_bird_type',
                'early_bird_price',
                'early_bird_ends_at',
                'early_bird_ticket_limit',
            ]);
        });
    }
};
