<?php

namespace Database\Seeders;

use App\Models\Cms\Faq;
use Illuminate\Database\Seeder;

class FaqSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $faqs = [
            [
                'question' => 'How do I place an order?',
                'answer' => 'You can place an order directly through our website by browsing our selection, adding items to your cart, and proceeding to checkout. You can also call us at +254 700 004499 or visit our wine lounge in Westlands.',
                'category' => 'Orders',
                'is_active' => true,
                'sort_order' => 1,
            ],
            [
                'question' => 'What payment methods do you accept?',
                'answer' => 'We accept Visa, MasterCard, M-Pesa, and bank transfers. All payments are processed securely through our payment gateway.',
                'category' => 'Payment',
                'is_active' => true,
                'sort_order' => 2,
            ],
            [
                'question' => 'Do you offer delivery?',
                'answer' => 'Yes, we offer delivery services throughout Kenya. Delivery fees and times vary based on your location. Free delivery is available for orders over a certain amount. Please check our delivery information page for details.',
                'category' => 'Delivery',
                'is_active' => true,
                'sort_order' => 3,
            ],
            [
                'question' => 'Can I return or exchange a product?',
                'answer' => 'Yes, we accept returns and exchanges within 7 days of purchase, provided the product is unopened and in its original condition. Please see our Refund Policy for complete details.',
                'category' => 'Returns',
                'is_active' => true,
                'sort_order' => 4,
            ],
            [
                'question' => 'Do you offer wine tasting events?',
                'answer' => 'Yes! We regularly host wine tasting events at our Wine Lounge. Check our Events page for upcoming tastings and special events. Private tastings can also be arranged for groups.',
                'category' => 'Events',
                'is_active' => true,
                'sort_order' => 5,
            ],
            [
                'question' => 'Do you have a physical store I can visit?',
                'answer' => 'Yes, our Wine Lounge is located in Westlands. You can visit us to browse our selection, get expert recommendations, or enjoy a glass of wine. We\'re open Monday through Saturday.',
                'category' => 'Store',
                'is_active' => true,
                'sort_order' => 6,
            ],
            [
                'question' => 'Do you offer wholesale pricing?',
                'answer' => 'Yes, we offer wholesale pricing for businesses, restaurants, and events. Please contact us at info@californiawineskenya.com or call +254 700 004499 to discuss your needs.',
                'category' => 'Wholesale',
                'is_active' => true,
                'sort_order' => 7,
            ],
            [
                'question' => 'How should I store my wine?',
                'answer' => 'Wine should be stored in a cool, dark place with consistent temperature (ideally 12-15°C). Keep bottles horizontal to keep corks moist. Avoid storing wine in direct sunlight or near heat sources.',
                'category' => 'Wine Care',
                'is_active' => true,
                'sort_order' => 8,
            ],
            [
                'question' => 'Do you ship internationally?',
                'answer' => 'Currently, we only ship within Kenya. For international inquiries, please contact us directly to discuss options.',
                'category' => 'Shipping',
                'is_active' => true,
                'sort_order' => 9,
            ],
            [
                'question' => 'Can I get wine recommendations?',
                'answer' => 'Absolutely! Our team of wine experts is happy to provide recommendations based on your preferences, occasion, or budget. Visit our lounge, call us, or use our online chat feature.',
                'category' => 'Support',
                'is_active' => true,
                'sort_order' => 10,
            ],
        ];

        foreach ($faqs as $faq) {
            Faq::updateOrCreate(
                ['question' => $faq['question']],
                $faq
            );
        }
    }
}
