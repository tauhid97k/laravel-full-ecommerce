import { Head, usePage } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CmsData } from '@/types/cms';

interface FAQ {
    id?: number;
    question: string;
    answer: string;
    category?: string;
    is_active?: boolean;
}

export default function FAQs() {
    const { cms } = usePage<{ cms?: CmsData }>().props;

    // Get FAQs from CMS or use fallback
    const defaultFaqs: FAQ[] = [
        {
            question: 'How do I place an order?',
            answer: 'You can place an order directly through our website by browsing our selection, adding items to your cart, and proceeding to checkout. You can also call us at +254 700 004499 or visit our wine lounge in Westlands.',
        },
        {
            question: 'What payment methods do you accept?',
            answer: 'We accept Visa, MasterCard, M-Pesa, and bank transfers. All payments are processed securely through our payment gateway.',
        },
        {
            question: 'Do you offer delivery?',
            answer: 'Yes, we offer delivery services throughout Kenya. Delivery fees and times vary based on your location. Free delivery is available for orders over a certain amount. Please check our delivery information page for details.',
        },
        {
            question: 'Can I return or exchange a product?',
            answer: 'Yes, we accept returns and exchanges within 7 days of purchase, provided the product is unopened and in its original condition. Please see our Refund Policy for complete details.',
        },
        {
            question: 'Do you offer wine tasting events?',
            answer: 'Yes! We regularly host wine tasting events at our Wine Lounge. Check our Events page for upcoming tastings and special events. Private tastings can also be arranged for groups.',
        },
        {
            question: 'Do you have a physical store I can visit?',
            answer: 'Yes, our Wine Lounge is located in Westlands. You can visit us to browse our selection, get expert recommendations, or enjoy a glass of wine. We\'re open Monday through Saturday.',
        },
        {
            question: 'Do you offer wholesale pricing?',
            answer: 'Yes, we offer wholesale pricing for businesses, restaurants, and events. Please contact us at info@californiawineskenya.com or call +254 700 004499 to discuss your needs.',
        },
        {
            question: 'How should I store my wine?',
            answer: 'Wine should be stored in a cool, dark place with consistent temperature (ideally 12-15°C). Keep bottles horizontal to keep corks moist. Avoid storing wine in direct sunlight or near heat sources.',
        },
        {
            question: 'Do you ship internationally?',
            answer: 'Currently, we only ship within Kenya. For international inquiries, please contact us directly to discuss options.',
        },
        {
            question: 'Can I get wine recommendations?',
            answer: 'Absolutely! Our team of wine experts is happy to provide recommendations based on your preferences, occasion, or budget. Visit our lounge, call us, or use our online chat feature.',
        },
    ];

    const faqs = (cms?.faqs && cms.faqs.length > 0) ? cms.faqs : defaultFaqs;
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const toggleFAQ = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <PublicLayout>
            <Head title="Frequently Asked Questions" />
            <div className="container mx-auto px-4 py-12">
                <div className="max-w-3xl mx-auto">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h1>
                    <p className="text-gray-600 mb-8">
                        Find answers to common questions about our wines, services, and policies.
                    </p>

                    <div className="space-y-4">
                        {faqs.map((faq, index) => (
                            <div
                                key={index}
                                className="bg-white rounded-lg border border-gray-200 overflow-hidden"
                            >
                                <button
                                    onClick={() => toggleFAQ(index)}
                                    className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                                >
                                    <span className="font-semibold text-gray-900 pr-4">
                                        {faq.question}
                                    </span>
                                    <ChevronDown
                                        className={cn(
                                            'h-5 w-5 text-gray-500 flex-shrink-0 transition-transform',
                                            openIndex === index && 'transform rotate-180'
                                        )}
                                    />
                                </button>
                                {openIndex === index && (
                                    <div className="px-6 pb-4">
                                        <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="mt-12 p-6 bg-gray-50 rounded-lg">
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">Still have questions?</h2>
                        <p className="text-gray-700 mb-4">
                            Can't find what you're looking for? Our team is here to help!
                        </p>
                        <div className="space-y-2 text-gray-700">
                            <p>
                                <strong>Email:</strong> info@californiawineskenya.com
                            </p>
                            <p>
                                <strong>Phone:</strong> +254 700 004499
                            </p>
                            <p>
                                <strong>Visit us:</strong> Vino Luxe Lounge, Westlands
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}

