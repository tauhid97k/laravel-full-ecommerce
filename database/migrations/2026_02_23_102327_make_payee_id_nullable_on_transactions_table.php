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
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropForeign(['payee_id']);
            $table->foreignId('payee_id')->nullable()->change();
            $table->foreign('payee_id')->references('id')->on('users')->cascadeOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropForeign(['payee_id']);
            $table->foreignId('payee_id')->nullable(false)->change();
            $table->foreign('payee_id')->references('id')->on('users')->cascadeOnDelete();
        });
    }
};
