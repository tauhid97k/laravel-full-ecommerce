<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('delivery_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->string('type')->default('string');
            $table->string('group')->default('general');
            $table->string('label')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // Insert default delivery settings
        DB::table('delivery_settings')->insert([
            // Store Pickup
            [
                'key' => 'store_pickup_enabled',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'store_pickup',
                'label' => 'Enable Store Pickup',
                'description' => 'Allow customers to pick up orders from the store',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'key' => 'store_pickup_fee',
                'value' => '0',
                'type' => 'integer',
                'group' => 'store_pickup',
                'label' => 'Store Pickup Fee (KES)',
                'description' => 'Fee for store pickup (usually 0 for free)',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // Inside Nairobi
            [
                'key' => 'nairobi_enabled',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'nairobi',
                'label' => 'Enable Nairobi Delivery',
                'description' => 'Allow delivery within Nairobi',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'key' => 'nairobi_free_delivery_threshold',
                'value' => '600000',
                'type' => 'integer',
                'group' => 'nairobi',
                'label' => 'Free Delivery Threshold (cents)',
                'description' => 'Orders above this amount get free delivery in Nairobi (in cents, 600000 = KES 6,000)',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'key' => 'nairobi_delivery_fee',
                'value' => '30000',
                'type' => 'integer',
                'group' => 'nairobi',
                'label' => 'Nairobi Delivery Fee (cents)',
                'description' => 'Delivery fee for orders below threshold (in cents, 30000 = KES 300)',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // Outside Nairobi (Countrywide)
            [
                'key' => 'countrywide_enabled',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'countrywide',
                'label' => 'Enable Countrywide Delivery',
                'description' => 'Allow delivery outside Nairobi',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'key' => 'countrywide_delivery_fee',
                'value' => '60000',
                'type' => 'integer',
                'group' => 'countrywide',
                'label' => 'Countrywide Delivery Fee (cents)',
                'description' => 'Base delivery fee for countrywide delivery (in cents, 60000 = KES 600)',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'key' => 'countrywide_bottle_limit',
                'value' => '6',
                'type' => 'integer',
                'group' => 'countrywide',
                'label' => 'Bottle Limit',
                'description' => 'Maximum bottles included in base countrywide delivery fee',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'key' => 'countrywide_extra_bottle_fee',
                'value' => '10000',
                'type' => 'integer',
                'group' => 'countrywide',
                'label' => 'Extra Bottle Fee (cents)',
                'description' => 'Additional fee per bottle above the limit (in cents, 10000 = KES 100)',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('delivery_settings');
    }
};
