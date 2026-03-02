<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RolesPermissionsSeeder::class,
            PaymentMethodSeeder::class,
            CmsSettingsSeeder::class,
            CmsSectionsSeeder::class,
            FaqSeeder::class,
            LegalPagesSeeder::class,
            CategorySeeder::class,
            RegionSeeder::class,
            ProductSeeder::class,
            OrderSeeder::class,
            ProductReviewSeeder::class,
            TransactionSeeder::class,
            EventSeeder::class,
            BlogSeeder::class,
            TestimonialSeeder::class,
            GiftCardProductSeeder::class,
            GiftCardSeeder::class,
        ]);
    }
}
