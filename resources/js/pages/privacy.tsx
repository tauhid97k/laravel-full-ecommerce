import { Head } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';

export default function Privacy() {
    return (
        <PublicLayout>
            <Head title="Privacy Policy" />
            <div className="container mx-auto px-4 py-12">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-4xl font-bold text-gray-900 mb-6">Privacy Policy</h1>
                    <p className="text-gray-600 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

                    <div className="prose prose-lg max-w-none space-y-8">
                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">1. Introduction</h2>
                            <p className="text-gray-700 leading-relaxed">
                                California Wines by Rose ("we," "our," or "us") is committed to protecting your privacy. 
                                This Privacy Policy explains how we collect, use, disclose, and safeguard your information 
                                when you visit our website and use our services.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">2. Information We Collect</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">We collect information that you provide directly to us, including:</p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>Name, email address, phone number, and mailing address</li>
                                <li>Payment information (processed securely through our payment gateway)</li>
                                <li>Order history and preferences</li>
                                <li>Account credentials if you create an account</li>
                                <li>Communications with us, including customer service inquiries</li>
                            </ul>
                            <p className="text-gray-700 leading-relaxed mt-4">
                                We also automatically collect certain information when you visit our website, such as IP address, 
                                browser type, device information, and usage patterns through cookies and similar technologies.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">3. How We Use Your Information</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">We use the information we collect to:</p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>Process and fulfill your orders</li>
                                <li>Communicate with you about your orders, products, and services</li>
                                <li>Send you marketing communications (with your consent)</li>
                                <li>Improve our website and services</li>
                                <li>Prevent fraud and ensure security</li>
                                <li>Comply with legal obligations</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">4. Information Sharing</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                We do not sell your personal information. We may share your information with:
                            </p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>Service providers who assist us in operating our website and conducting our business</li>
                                <li>Payment processors to handle transactions</li>
                                <li>Shipping companies to deliver your orders</li>
                                <li>Legal authorities when required by law or to protect our rights</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">5. Data Security</h2>
                            <p className="text-gray-700 leading-relaxed">
                                We implement appropriate technical and organizational measures to protect your personal information 
                                against unauthorized access, alteration, disclosure, or destruction. However, no method of 
                                transmission over the Internet is 100% secure, and we cannot guarantee absolute security.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">6. Cookies</h2>
                            <p className="text-gray-700 leading-relaxed">
                                We use cookies and similar technologies to enhance your experience, analyze site traffic, and 
                                personalize content. You can control cookies through your browser settings, but disabling cookies 
                                may limit your ability to use certain features of our website.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">7. Your Rights</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">You have the right to:</p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>Access and receive a copy of your personal information</li>
                                <li>Correct inaccurate or incomplete information</li>
                                <li>Request deletion of your personal information</li>
                                <li>Object to or restrict processing of your information</li>
                                <li>Opt-out of marketing communications</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">8. Children's Privacy</h2>
                            <p className="text-gray-700 leading-relaxed">
                                Our services are not intended for individuals under the age of 18. We do not knowingly collect 
                                personal information from children. If you believe we have collected information from a child, 
                                please contact us immediately.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">9. Changes to This Policy</h2>
                            <p className="text-gray-700 leading-relaxed">
                                We may update this Privacy Policy from time to time. We will notify you of any changes by posting 
                                the new Privacy Policy on this page and updating the "Last updated" date.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">10. Contact Us</h2>
                            <p className="text-gray-700 leading-relaxed">
                                If you have questions about this Privacy Policy or wish to exercise your rights, please contact us at:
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

