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
        Schema::create('reservation_tables', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // e.g., "Table 1", "VIP Corner", "Terrace A"
            $table->string('location')->nullable(); // e.g., "Indoor", "Outdoor", "VIP Section"
            $table->unsignedInteger('min_capacity')->default(1);
            $table->unsignedInteger('max_capacity');
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
            $table->softDeletes();

            $table->index('is_active');
            $table->index('max_capacity');
        });

        // Insert default tables
        $tables = [
            ['name' => 'Table 1', 'location' => 'Main Hall', 'min_capacity' => 1, 'max_capacity' => 4, 'sort_order' => 1],
            ['name' => 'Table 2', 'location' => 'Main Hall', 'min_capacity' => 1, 'max_capacity' => 4, 'sort_order' => 2],
            ['name' => 'Table 3', 'location' => 'Main Hall', 'min_capacity' => 2, 'max_capacity' => 6, 'sort_order' => 3],
            ['name' => 'Table 4', 'location' => 'Main Hall', 'min_capacity' => 2, 'max_capacity' => 6, 'sort_order' => 4],
            ['name' => 'VIP Booth 1', 'location' => 'VIP Section', 'min_capacity' => 4, 'max_capacity' => 8, 'sort_order' => 5],
            ['name' => 'VIP Booth 2', 'location' => 'VIP Section', 'min_capacity' => 4, 'max_capacity' => 10, 'sort_order' => 6],
            ['name' => 'Terrace Table 1', 'location' => 'Outdoor Terrace', 'min_capacity' => 2, 'max_capacity' => 4, 'sort_order' => 7],
            ['name' => 'Terrace Table 2', 'location' => 'Outdoor Terrace', 'min_capacity' => 2, 'max_capacity' => 6, 'sort_order' => 8],
        ];

        foreach ($tables as $table) {
            \DB::table('reservation_tables')->insert(array_merge($table, [
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]));
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reservation_tables');
    }
};
