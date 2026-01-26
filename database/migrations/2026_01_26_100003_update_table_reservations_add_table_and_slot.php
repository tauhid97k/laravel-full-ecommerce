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
        Schema::table('table_reservations', function (Blueprint $table) {
            // Add table reference (optional - system can auto-assign)
            $table->foreignId('reservation_table_id')
                ->nullable()
                ->after('order_id')
                ->constrained('reservation_tables')
                ->nullOnDelete();
            
            // Add time slot reference
            $table->time('slot_start_time')->nullable()->after('reservation_time');
            $table->time('slot_end_time')->nullable()->after('slot_start_time');
            
            // Add CAPTCHA verification tracking
            $table->string('captcha_token')->nullable()->after('payment_note');
            $table->decimal('captcha_score', 3, 2)->nullable()->after('captcha_token');
            
            // Add source tracking
            $table->string('source')->default('website')->after('captcha_score'); // website, phone, walk-in
            
            // Add occasion field
            $table->string('occasion')->nullable()->after('special_notes'); // birthday, anniversary, business, etc.

            // Index for table assignments
            $table->index('reservation_table_id');
            $table->index(['reservation_date', 'slot_start_time']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('table_reservations', function (Blueprint $table) {
            $table->dropForeign(['reservation_table_id']);
            $table->dropColumn([
                'reservation_table_id',
                'slot_start_time',
                'slot_end_time',
                'captcha_token',
                'captcha_score',
                'source',
                'occasion',
            ]);
        });
    }
};
