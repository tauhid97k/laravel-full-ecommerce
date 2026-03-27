<?php

namespace Database\Seeders;

use App\Models\Cms\Section;
use Illuminate\Database\Seeder;

class CmsSectionsSeeder extends Seeder
{
    public function run(): void
    {
        $sections = [
            // Hero Section
            [
                'key' => 'hero',
                'name' => 'Hero Section',
                'page' => 'home',
                'title' => 'Discover Sophisticated Wines of California & Washington In Kenya',
                'subtitle' => null,
                'description' => 'Premium wine collection, exclusive wine tastings, personalised events and doorstep delivery across Kenya. Reward yourself with our sophisticated wines.',
                'content' => null,
                'image' => null,
                'background_image' => null,
                'cta_buttons' => json_encode([
                    [
                        'label' => 'Shop Wines',
                        'url' => '/shop',
                        'icon' => 'Wine',
                        'style' => 'primary'
                    ],
                    [
                        'label' => 'Shop Spirits & Beers',
                        'url' => '/shop',
                        'icon' => 'Beer',
                        'style' => 'primary'
                    ],
                    [
                        'label' => 'Book Wine Lounge',
                        'url' => '/wine-lounge',
                        'icon' => 'Armchair',
                        'style' => 'secondary'
                    ]
                ]),
                'is_active' => true,
                'sort_order' => 1,
                'settings' => json_encode([
                    'background_gradient' => 'from-[#A42062] to-[#6D182F]',
                    'text_color' => 'white',
                    'highlight_color' => '#FFD862'
                ]),
            ],

            // Features Section
            [
                'key' => 'features',
                'name' => 'Features/Offers Section',
                'page' => 'home',
                'title' => null,
                'subtitle' => null,
                'description' => null,
                'content' => json_encode([
                    [
                        'icon' => 'Gift',
                        'main_text' => 'Buy 1 Get 2nd',
                        'promo_text' => '50% Off'
                    ],
                    [
                        'icon' => 'Truck',
                        'main_text' => 'Free Delivery',
                        'promo_text' => 'Orders 5000+'
                    ],
                    [
                        'icon' => 'Wine',
                        'main_text' => 'Unwind With Wine',
                        'promo_text' => 'Fridays Ksh 550/Glass'
                    ],
                    [
                        'icon' => 'Percent',
                        'main_text' => 'Get 5% OFF',
                        'promo_text' => 'Your First Order'
                    ]
                ]),
                'image' => null,
                'background_image' => null,
                'cta_buttons' => null,
                'is_active' => true,
                'sort_order' => 2,
                'settings' => json_encode([
                    'background_gradient' => 'from-[#A42062] to-[#6D182F]'
                ]),
            ],

            // Wine Lounge Section
            [
                'key' => 'wine_lounge',
                'name' => 'Wine Lounge Experience',
                'page' => 'home',
                'title' => 'Wine Lounge Experience',
                'subtitle' => 'Reserve your table for an unforgettable wine tasting experience',
                'description' => 'Step into our exclusive Wine Lounge—where sophistication meets flavor. Enjoy curated tastings, intimate gatherings, and a journey through California\'s finest wines right here in Kenya.',
                'content' => json_encode([
                    'heading' => 'Experience the Essence of Wine Culture',
                    'features' => [
                        [
                            'icon' => 'Wine',
                            'title' => 'Expert Sommeliers',
                            'description' => 'Guided tastings from certified wine experts.'
                        ],
                        [
                            'icon' => 'Package',
                            'title' => 'Premium Selection',
                            'description' => 'Handpicked California wines and gourmet pairings.'
                        ],
                        [
                            'icon' => 'Heart',
                            'title' => 'Intimate Ambience',
                            'description' => 'Cozy, refined, and perfect for small gatherings.'
                        ],
                        [
                            'icon' => 'MapPin',
                            'title' => 'Prime Location',
                            'description' => 'Easily accessible in the heart of Nairobi.'
                        ]
                    ]
                ]),
                'image' => null,
                'background_image' => null,
                'cta_buttons' => json_encode([
                    [
                        'label' => 'Book a Table Now!',
                        'url' => '/wine-lounge',
                        'style' => 'primary'
                    ]
                ]),
                'is_active' => true,
                'sort_order' => 5,
                'settings' => json_encode([
                    'background_color' => 'white'
                ]),
            ],

            // Our Story Section
            [
                'key' => 'our_story',
                'name' => 'Our Story Section',
                'page' => 'home',
                'title' => 'Our Story',
                'subtitle' => 'About California Wines By Rose',
                'description' => null,
                'content' => '<p>California Wines by Rose was conceived out of a love for North American wines, focusing on Kenya. We have built strong partnerships with winemakers in California, Washington, and Oregon to bring you the finest selection of wines.</p><p>Founded by Rose Musyoka, our mission is to make premium wines accessible to wine enthusiasts across Kenya. We curate each bottle with care, ensuring that every wine in our collection meets our high standards for quality and taste.</p><p>From our wine lounge to your doorstep, we\'re committed to providing an exceptional wine experience that celebrates the art of winemaking and the joy of sharing great wine with friends and family.</p>',
                'image' => null,
                'background_image' => null,
                'cta_buttons' => json_encode([
                    [
                        'label' => 'Read More',
                        'url' => '/about',
                        'style' => 'primary'
                    ]
                ]),
                'is_active' => true,
                'sort_order' => 7,
                'settings' => json_encode([
                    'year_founded' => '1985',
                    'images' => [],
                    'background_color' => 'white'
                ]),
            ],

            // ===== ABOUT PAGE SECTIONS =====

            // About Hero Section
            [
                'key' => 'about_hero',
                'name' => 'About Hero Section',
                'page' => 'about',
                'title' => 'About California Wines By Rose',
                'subtitle' => null,
                'description' => '<p>Like all good Ideas, California wines by Rose was conceptualized out of great love; a great love and desire of sharing a passion and taste of North America\'s wines with Kenya.</p><p>California wines by Rose has partnered with well-known wineries and family-owned winemakers in the State of California, Washington, and Oregon, to exclusively import, distribute, and sell their wines in the East and Central African region, with a focus on Kenya – the native home of Rose Musyoka, the founder of California Wines by Rose.</p>',
                'content' => null,
                'image' => null,
                'background_image' => null,
                'cta_buttons' => null,
                'is_active' => true,
                'sort_order' => 1,
                'settings' => null,
            ],

            // Meet Rose Section
            [
                'key' => 'meet_founder',
                'name' => 'Meet The Founder Section',
                'page' => 'about',
                'title' => 'Meet Rose – Founder, Director And Owner',
                'subtitle' => null,
                'description' => '<p>I\'m not a wine sommelier. I just know and enjoy a good glass of wine. And I love it even more if it\'s from California or Washington State. Although I\'ve had no involvement or training in the wine industry other than as a consumer, you may call me a wine enthusiast. During the time that I\'ve been enjoying wine, I\'ve learned a thing or two about wine, among them, that wine is about relationships and sharing.</p>',
                'content' => null,
                'image' => null,
                'background_image' => null,
                'cta_buttons' => null,
                'is_active' => true,
                'sort_order' => 2,
                'settings' => null,
            ],

            // Why California Wine Section
            [
                'key' => 'why_california',
                'name' => 'Why California Wine Section',
                'page' => 'about',
                'title' => 'Why California Wine',
                'subtitle' => null,
                'description' => '<p>The United States of America (USA) as a country ranks 4th worldwide in terms of wine production; thanks to the substantial quantities produced in the Golden State of California and other smaller wine-grape growing states.</p>',
                'content' => null,
                'image' => null,
                'background_image' => null,
                'cta_buttons' => null,
                'is_active' => true,
                'sort_order' => 3,
                'settings' => null,
            ],
        ];

        foreach ($sections as $section) {
            Section::updateOrCreate(
                ['key' => $section['key'], 'page' => $section['page']],
                $section
            );
        }
    }
}
