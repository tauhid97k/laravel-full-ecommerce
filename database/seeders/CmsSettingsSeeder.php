<?php

namespace Database\Seeders;

use App\Models\Cms\Setting;
use Illuminate\Database\Seeder;

class CmsSettingsSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            // Site Settings
            ['key' => 'site_name', 'value' => 'California Wines Kenya', 'type' => 'text', 'group' => 'site'],
            ['key' => 'site_tagline', 'value' => 'Premium Wines & Unforgettable Experiences', 'type' => 'text', 'group' => 'site'],
            ['key' => 'site_logo', 'value' => '/images/logo.png', 'type' => 'image', 'group' => 'site'],
            ['key' => 'site_logo_white', 'value' => '/images/white-logo.png', 'type' => 'image', 'group' => 'site'],
            ['key' => 'site_favicon', 'value' => '/favicon.ico', 'type' => 'image', 'group' => 'site'],

            // Contact Information
            ['key' => 'contact_phone', 'value' => '+254 700 004499', 'type' => 'text', 'group' => 'contact'],
            ['key' => 'contact_phone_secondary', 'value' => '', 'type' => 'text', 'group' => 'contact'],
            ['key' => 'contact_whatsapp', 'value' => '+254 700 004499', 'type' => 'text', 'group' => 'contact'],
            ['key' => 'contact_email', 'value' => 'info@californiawineskenya.com', 'type' => 'text', 'group' => 'contact'],
            ['key' => 'contact_address', 'value' => 'Vino Luxe Lounge, Westlands', 'type' => 'textarea', 'group' => 'contact'],
            ['key' => 'contact_address_full', 'value' => 'KENRAIL Towers, Mezzanine 3 Westlands (Next to 9West) Nairobi, Kenya', 'type' => 'textarea', 'group' => 'contact'],

            // Social Media
            ['key' => 'social_facebook', 'value' => '', 'type' => 'text', 'group' => 'social'],
            ['key' => 'social_instagram', 'value' => '', 'type' => 'text', 'group' => 'social'],
            ['key' => 'social_twitter', 'value' => '', 'type' => 'text', 'group' => 'social'],
            ['key' => 'social_pinterest', 'value' => '', 'type' => 'text', 'group' => 'social'],
            ['key' => 'social_linkedin', 'value' => '', 'type' => 'text', 'group' => 'social'],
            ['key' => 'social_youtube', 'value' => '', 'type' => 'text', 'group' => 'social'],

            // SEO Defaults
            ['key' => 'seo_default_title', 'value' => 'California Wines Kenya - Premium Wines & Wine Experiences', 'type' => 'text', 'group' => 'seo'],
            ['key' => 'seo_default_description', 'value' => 'Kenya\'s premier destination for premium wines and unforgettable wine experiences. Curating the world\'s finest selections since 2010.', 'type' => 'textarea', 'group' => 'seo'],
            ['key' => 'seo_default_keywords', 'value' => 'wine, wines, california wines, kenya, wine shop, wine lounge', 'type' => 'text', 'group' => 'seo'],
            ['key' => 'seo_default_og_image', 'value' => '/images/og-default.jpg', 'type' => 'image', 'group' => 'seo'],
            ['key' => 'seo_default_robots', 'value' => 'index, follow', 'type' => 'text', 'group' => 'seo'],

            // Footer
            ['key' => 'footer_description', 'value' => 'Kenya\'s premier destination for premium wines and unforgettable wine experiences. Curating the world\'s finest selections since 2010.', 'type' => 'textarea', 'group' => 'footer'],
            ['key' => 'footer_copyright', 'value' => '© ' . date('Y') . ' California Wines Kenya. All rights reserved.', 'type' => 'text', 'group' => 'footer'],
        ];

        foreach ($settings as $setting) {
            Setting::updateOrCreate(
                ['key' => $setting['key']],
                $setting
            );
        }
    }
}
