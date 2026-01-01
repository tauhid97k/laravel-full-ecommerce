import { Head } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';

export default function Terms() {
    return (
        <PublicLayout>
            <Head title="Terms & Conditions" />
            <div className="container mx-auto px-4 py-12">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-4xl font-bold text-gray-900 mb-6">Terms & Conditions</h1>
                    <p className="text-gray-600 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

                    <div className="prose prose-lg max-w-none space-y-8">
                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">1. Acceptance of Terms</h2>
                            <p className="text-gray-700 leading-relaxed">
                                By accessing and using this website, you accept and agree to be bound by the terms and 
                                provision of this agreement. If you do not agree to abide by the above, please do not use this service.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">2. Use License</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                Permission is granted to temporarily download one copy of the materials on California Wines by Rose's 
                                website for personal, non-commercial transitory viewing only. This is the grant of a license, not a 
                                transfer of title, and under this license you may not:
                            </p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>Modify or copy the materials</li>
                                <li>Use the materials for any commercial purpose or for any public display</li>
                                <li>Attempt to decompile or reverse engineer any software contained on the website</li>
                                <li>Remove any copyright or other proprietary notations from the materials</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">3. Age Restrictions</h2>
                            <p className="text-gray-700 leading-relaxed">
                                You must be at least 18 years old to purchase alcohol from our website. By placing an order, 
                                you confirm that you are of legal drinking age in your jurisdiction. We reserve the right to 
                                request proof of age at any time.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">4. Product Information</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                We strive to provide accurate product descriptions and images. However, we do not warrant that 
                                product descriptions or other content on this site is accurate, complete, reliable, current, or 
                                error-free. If a product offered by us is not as described, your sole remedy is to return it in 
                                unused condition.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">5. Pricing and Payment</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                All prices are listed in Kenyan Shillings (KES) and are subject to change without notice. We 
                                reserve the right to refuse or cancel any order at any time. Payment must be received before 
                                order processing and shipment.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">6. Shipping and Delivery</h2>
                            <p className="text-gray-700 leading-relaxed">
                                Delivery times are estimates and not guaranteed. We are not responsible for delays caused by 
                                shipping carriers or customs. Risk of loss and title for products purchased from this website 
                                pass to you upon delivery to the carrier.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">7. Returns and Refunds</h2>
                            <p className="text-gray-700 leading-relaxed">
                                Please refer to our Refund Policy for detailed information about returns and refunds.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">8. Limitation of Liability</h2>
                            <p className="text-gray-700 leading-relaxed">
                                In no event shall California Wines by Rose or its suppliers be liable for any damages (including, 
                                without limitation, damages for loss of data or profit, or due to business interruption) arising 
                                out of the use or inability to use the materials on our website.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">9. Governing Law</h2>
                            <p className="text-gray-700 leading-relaxed">
                                These terms and conditions are governed by and construed in accordance with the laws of Kenya and 
                                you irrevocably submit to the exclusive jurisdiction of the courts in that location.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">10. Contact Information</h2>
                            <p className="text-gray-700 leading-relaxed">
                                If you have any questions about these Terms & Conditions, please contact us at 
                                info@californiawineskenya.com or +254 700 004499.
                            </p>
                        </section>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}

