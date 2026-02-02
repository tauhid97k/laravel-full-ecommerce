<?php

namespace Database\Seeders;

use App\Models\Cms\Page;
use Illuminate\Database\Seeder;

class LegalPagesSeeder extends Seeder
{
    public function run(): void
    {
        $pages = [
            [
                'slug' => 'terms-and-conditions',
                'title' => 'Terms & Conditions',
                'content' => $this->getTermsContent(),
                'is_active' => true,
                'sort_order' => 1,
            ],
            [
                'slug' => 'privacy-policy',
                'title' => 'Privacy Policy',
                'content' => $this->getPrivacyContent(),
                'is_active' => true,
                'sort_order' => 2,
            ],
            [
                'slug' => 'returns-and-refunds',
                'title' => 'Refund & Return Policy',
                'content' => $this->getRefundContent(),
                'is_active' => true,
                'sort_order' => 3,
            ],
            [
                'slug' => 'delivery-info',
                'title' => 'Delivery Information',
                'content' => $this->getDeliveryContent(),
                'is_active' => true,
                'sort_order' => 4,
            ],
        ];

        foreach ($pages as $pageData) {
            Page::updateOrCreate(
                ['slug' => $pageData['slug']],
                $pageData
            );
        }
    }

    private function getTermsContent(): string
    {
        return <<<HTML
<h2>1. Acceptance of Terms</h2>
<p>By accessing and using this website, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.</p>

<h2>2. Use License</h2>
<p>Permission is granted to temporarily download one copy of the materials on California Wines by Rose's website for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:</p>
<ul>
<li>Modify or copy the materials</li>
<li>Use the materials for any commercial purpose or for any public display</li>
<li>Attempt to decompile or reverse engineer any software contained on the website</li>
<li>Remove any copyright or other proprietary notations from the materials</li>
</ul>

<h2>3. Age Restrictions</h2>
<p>You must be at least 18 years old to purchase alcohol from our website. By placing an order, you confirm that you are of legal drinking age in your jurisdiction. We reserve the right to request proof of age at any time.</p>

<h2>4. Product Information</h2>
<p>We strive to provide accurate product descriptions and images. However, we do not warrant that product descriptions or other content on this site is accurate, complete, reliable, current, or error-free. If a product offered by us is not as described, your sole remedy is to return it in unused condition.</p>

<h2>5. Pricing and Payment</h2>
<p>All prices are listed in Kenyan Shillings (KES) and are subject to change without notice. We reserve the right to refuse or cancel any order at any time. Payment must be received before order processing and shipment.</p>

<h2>6. Shipping and Delivery</h2>
<p>Delivery times are estimates and not guaranteed. We are not responsible for delays caused by shipping carriers or customs. Risk of loss and title for products purchased from this website pass to you upon delivery to the carrier.</p>

<h2>7. Returns and Refunds</h2>
<p>Please refer to our Refund Policy for detailed information about returns and refunds.</p>

<h2>8. Limitation of Liability</h2>
<p>In no event shall California Wines by Rose or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on our website.</p>

<h2>9. Governing Law</h2>
<p>These terms and conditions are governed by and construed in accordance with the laws of Kenya and you irrevocably submit to the exclusive jurisdiction of the courts in that location.</p>

<h2>10. Contact Information</h2>
<p>If you have any questions about these Terms & Conditions, please contact us at info@californiawineskenya.com or +254 700 004499.</p>
HTML;
    }

    private function getPrivacyContent(): string
    {
        return <<<HTML
<h2>1. Introduction</h2>
<p>California Wines by Rose ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website and use our services.</p>

<h2>2. Information We Collect</h2>
<p>We collect information that you provide directly to us, including:</p>
<ul>
<li>Name, email address, phone number, and mailing address</li>
<li>Payment information (processed securely through our payment gateway)</li>
<li>Order history and preferences</li>
<li>Account credentials if you create an account</li>
<li>Communications with us, including customer service inquiries</li>
</ul>
<p>We also automatically collect certain information when you visit our website, such as IP address, browser type, device information, and usage patterns through cookies and similar technologies.</p>

<h2>3. How We Use Your Information</h2>
<p>We use the information we collect to:</p>
<ul>
<li>Process and fulfill your orders</li>
<li>Communicate with you about your orders, products, and services</li>
<li>Send you marketing communications (with your consent)</li>
<li>Improve our website and services</li>
<li>Prevent fraud and ensure security</li>
<li>Comply with legal obligations</li>
</ul>

<h2>4. Information Sharing</h2>
<p>We do not sell your personal information. We may share your information with:</p>
<ul>
<li>Service providers who assist us in operating our website and conducting our business</li>
<li>Payment processors to handle transactions</li>
<li>Shipping companies to deliver your orders</li>
<li>Legal authorities when required by law or to protect our rights</li>
</ul>

<h2>5. Data Security</h2>
<p>We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet is 100% secure, and we cannot guarantee absolute security.</p>

<h2>6. Cookies</h2>
<p>We use cookies and similar technologies to enhance your experience, analyze site traffic, and personalize content. You can control cookies through your browser settings, but disabling cookies may limit your ability to use certain features of our website.</p>

<h2>7. Your Rights</h2>
<p>You have the right to:</p>
<ul>
<li>Access and receive a copy of your personal information</li>
<li>Correct inaccurate or incomplete information</li>
<li>Request deletion of your personal information</li>
<li>Object to or restrict processing of your information</li>
<li>Opt-out of marketing communications</li>
</ul>

<h2>8. Children's Privacy</h2>
<p>Our services are not intended for individuals under the age of 18. We do not knowingly collect personal information from children. If you believe we have collected information from a child, please contact us immediately.</p>

<h2>9. Changes to This Policy</h2>
<p>We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last updated" date.</p>

<h2>10. Contact Us</h2>
<p>If you have questions about this Privacy Policy or wish to exercise your rights, please contact us at:</p>
<p>Email: info@californiawineskenya.com<br>Phone: +254 700 004499<br>Address: Vino Luxe Lounge, Westlands, Nairobi, Kenya</p>
HTML;
    }

    private function getRefundContent(): string
    {
        return <<<HTML
<h2>1. Return Eligibility</h2>
<p>We accept returns and exchanges within 7 days of purchase, provided the following conditions are met:</p>
<ul>
<li>The product is unopened and in its original condition</li>
<li>The original packaging is intact and undamaged</li>
<li>You have proof of purchase (receipt or order confirmation)</li>
<li>The product was not purchased during a final sale or clearance event</li>
</ul>

<h2>2. Non-Returnable Items</h2>
<p>The following items cannot be returned:</p>
<ul>
<li>Opened or consumed products</li>
<li>Items damaged by misuse or negligence</li>
<li>Products without original packaging</li>
<li>Items purchased during special promotions marked as "final sale"</li>
<li>Custom or personalized orders</li>
</ul>

<h2>3. Defective or Damaged Products</h2>
<p>If you receive a defective or damaged product, please contact us within 48 hours of delivery. We will arrange for a replacement or full refund, including return shipping costs. Please provide photos of the damage when contacting us.</p>

<h2>4. Return Process</h2>
<p>To initiate a return:</p>
<ol>
<li>Contact us at info@californiawineskenya.com or +254 700 004499</li>
<li>Provide your order number and reason for return</li>
<li>We will provide you with a Return Authorization (RA) number</li>
<li>Package the item securely in its original packaging</li>
<li>Include the RA number and return form with your package</li>
<li>Ship the item to the address provided (return shipping costs are the customer's responsibility unless the item is defective)</li>
</ol>

<h2>5. Refund Processing</h2>
<p>Once we receive and inspect your returned item, we will process your refund within 5-7 business days. Refunds will be issued to the original payment method used for purchase.</p>
<p>Please note that shipping costs are non-refundable unless the return is due to our error or a defective product.</p>

<h2>6. Exchanges</h2>
<p>We offer exchanges for items of equal or greater value. If the new item costs more, you will be charged the difference. If it costs less, we will refund the difference. Exchanges are subject to the same return eligibility criteria.</p>

<h2>7. Store Credit</h2>
<p>In some cases, we may offer store credit instead of a refund. Store credit does not expire and can be used for future purchases. Store credit is non-transferable and non-refundable.</p>

<h2>8. Late or Missing Refunds</h2>
<p>If you haven't received your refund within 10 business days, please check the following:</p>
<ul>
<li>Check your bank account or credit card statement</li>
<li>Contact your bank or credit card company (processing may take additional time)</li>
<li>Contact us if you still haven't received your refund</li>
</ul>

<h2>9. Contact Information</h2>
<p>For questions about returns or refunds, please contact us:</p>
<p>Email: info@californiawineskenya.com<br>Phone: +254 700 004499<br>Address: Vino Luxe Lounge, Westlands, Nairobi, Kenya</p>
HTML;
    }

    private function getDeliveryContent(): string
    {
        return <<<HTML
<h2>1. Delivery Areas</h2>
<p>We currently deliver to all major areas within Nairobi and its environs. For deliveries outside Nairobi, please contact us to confirm availability and delivery charges.</p>

<h2>2. Delivery Times</h2>
<p>Our standard delivery times are:</p>
<ul>
<li><strong>Same Day Delivery:</strong> Orders placed before 2:00 PM on business days</li>
<li><strong>Next Day Delivery:</strong> Orders placed after 2:00 PM</li>
<li><strong>Weekend Deliveries:</strong> Available for orders placed by Friday 2:00 PM</li>
</ul>
<p>Please note that delivery times may vary during peak seasons, holidays, or due to unforeseen circumstances.</p>

<h2>3. Delivery Charges</h2>
<p>Delivery charges are calculated based on your location:</p>
<ul>
<li><strong>Within Nairobi CBD:</strong> Free delivery for orders above KES 5,000</li>
<li><strong>Nairobi Suburbs:</strong> Starting from KES 300</li>
<li><strong>Outside Nairobi:</strong> Charges vary based on distance</li>
</ul>
<p>Exact delivery charges will be displayed at checkout before you complete your order.</p>

<h2>4. Order Tracking</h2>
<p>Once your order is dispatched, you will receive an SMS and email notification with tracking information. You can also track your order by logging into your account on our website.</p>

<h2>5. Delivery Instructions</h2>
<p>Please ensure that:</p>
<ul>
<li>Someone 18 years or older is available to receive the delivery</li>
<li>Valid ID may be required to verify age upon delivery</li>
<li>The delivery address and contact number provided are accurate</li>
<li>Any special delivery instructions are included in your order notes</li>
</ul>

<h2>6. Failed Deliveries</h2>
<p>If delivery cannot be completed due to:</p>
<ul>
<li>No one available to receive the order</li>
<li>Incorrect address provided</li>
<li>Recipient unable to provide valid ID</li>
</ul>
<p>We will attempt to contact you to reschedule. A redelivery fee may apply for subsequent delivery attempts.</p>

<h2>7. Pickup Option</h2>
<p>You can also choose to pick up your order from our location:</p>
<p><strong>Vino Luxe Lounge</strong><br>Westlands, Nairobi, Kenya<br>Opening Hours: Monday - Saturday, 10:00 AM - 8:00 PM</p>
<p>Please bring your order confirmation and valid ID for pickup.</p>

<h2>8. Contact Us</h2>
<p>For delivery inquiries, please contact us:</p>
<p>Email: info@californiawineskenya.com<br>Phone: +254 700 004499<br>WhatsApp: +254 700 004499</p>
HTML;
    }
}
