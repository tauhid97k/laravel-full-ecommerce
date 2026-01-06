<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cms_sections', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique(); // hero, features, our_story, etc.
            $table->string('name'); // Display name
            $table->string('page')->default('home'); // home, about, etc.
            $table->string('title')->nullable();
            $table->text('subtitle')->nullable();
            $table->text('description')->nullable();
            $table->text('content')->nullable(); // JSON or HTML
            $table->string('image')->nullable();
            $table->string('background_image')->nullable();
            $table->json('cta_buttons')->nullable(); // [{text, url, style}]
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->json('settings')->nullable(); // Additional settings
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cms_sections');
    }
};
