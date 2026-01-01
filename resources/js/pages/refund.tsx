import { Head } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';

export default function Refund() {
    return (
        <PublicLayout>
            <Head title="Refund Policy" />
            <div className="container mx-auto px-4 py-12">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-4xl font-bold text-gray-900 mb-6">Refund & Return Policy</h1>
                    <p className="text-gray-600 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

                    <div className="prose prose-lg max-w-none space-y-8">
                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">1. Return Eligibility</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                We accept returns and exchanges within 7 days of purchase, provided the following conditions are met:
                            </p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>The product is unopened and in its original condition</li>
                                <li>The original packaging is intact and undamaged</li>
                                <li>You have proof of purchase (receipt or order confirmation)</li>
                                <li>The product was not purchased during a final sale or clearance event</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">2. Non-Returnable Items</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">The following items cannot be returned:</p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>Opened or consumed products</li>
                                <li>Items damaged by misuse or negligence</li>
                                <li>Products without original packaging</li>
                                <li>Items purchased during special promotions marked as "final sale"</li>
                                <li>Custom or personalized orders</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">3. Defective or Damaged Products</h2>
                            <p className="text-gray-700 leading-relaxed">
                                If you receive a defective or damaged product, please contact us within 48 hours of delivery. 
                                We will arrange for a replacement or full refund, including return shipping costs. Please provide 
                                photos of the damage when contacting us.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">4. Return Process</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">To initiate a return:</p>
                            <ol className="list-decimal pl-6 text-gray-700 space-y-2">
                                <li>Contact us at info@californiawineskenya.com or +254 700 004499</li>
                                <li>Provide your order number and reason for return</li>
                                <li>We will provide you with a Return Authorization (RA) number</li>
                                <li>Package the item securely in its original packaging</li>
                                <li>Include the RA number and return form with your package</li>
                                <li>Ship the item to the address provided (return shipping costs are the customer's responsibility unless the item is defective)</li>
                            </ol>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">5. Refund Processing</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                Once we receive and inspect your returned item, we will process your refund within 5-7 business days. 
                                Refunds will be issued to the original payment method used for purchase.
                            </p>
                            <p className="text-gray-700 leading-relaxed">
                                Please note that shipping costs are non-refundable unless the return is due to our error or a 
                                defective product.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">6. Exchanges</h2>
                            <p className="text-gray-700 leading-relaxed">
                                We offer exchanges for items of equal or greater value. If the new item costs more, you will be 
                                charged the difference. If it costs less, we will refund the difference. Exchanges are subject to 
                                the same return eligibility criteria.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">7. Store Credit</h2>
                            <p className="text-gray-700 leading-relaxed">
                                In some cases, we may offer store credit instead of a refund. Store credit does not expire and 
                                can be used for future purchases. Store credit is non-transferable and non-refundable.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">8. Late or Missing Refunds</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                If you haven't received your refund within 10 business days, please check the following:
                            </p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>Check your bank account or credit card statement</li>
                                <li>Contact your bank or credit card company (processing may take additional time)</li>
                                <li>Contact us if you still haven't received your refund</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">9. Contact Information</h2>
                            <p className="text-gray-700 leading-relaxed">
                                For questions about returns or refunds, please contact us:
                            </p>
                            <p className="text-gray-700 leading-relaxed mt-2">
                                Email: info@californiawineskenya.com<br />
                                Phone: +254 700 004499<br />
                                Address: Vino Luxe Lounge, Westlands, Nairobi, Kenya
                            </p>
                        </section>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}

