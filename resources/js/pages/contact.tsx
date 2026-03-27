import { useForm, usePage } from '@inertiajs/react';
import { SEOHead } from '@/components/seo-head';
import PublicLayout from '@/layouts/public-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function Contact() {
    const { flash } = usePage().props as { flash?: { success?: string } };
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/contact', {
            onSuccess: () => {
                reset();
            },
        });
    };

    return (
        <PublicLayout>
            <SEOHead
                title="Contact Us - KenyaCaliforniaWines"
                description="Get in touch with KenyaCaliforniaWines. Contact us for wine inquiries, orders, reservations, and event bookings. We're here to help!"
                canonical="https://wineshop.test/contact"
                keywords="contact, Kenya wines, wine shop, get in touch, wine inquiries"
            />
            {/* Hero Section */}
            <div className="bg-[#FCF9F4] py-12">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto text-center">
                        <h1 className="text-4xl md:text-5xl font-bold text-[#6D182F] mb-6">Contact Us</h1>
                        <p className="text-gray-700 text-lg leading-relaxed">
                            California Wines by Rose is a leading wholesaler and retailer of wines for quality-seeking and curious drinkers. We're the top supplier of wines from the Republic of Georgia and American wines in Kenya. Sourced directly from the Republic of Georgia, California, Washington State and Oregon, our wines are high quality, authentic and fruit-forward. Our shop is located at KENRAIL Towers, Westlands, Nairobi. Please use the information below to call or email us. Or visit us at our shop.
                        </p>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-12">
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Contact Information */}
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-2xl font-semibold text-gray-900 mb-6">Get in Touch</h2>
                                <div className="space-y-6">
                                    <div className="flex items-start gap-4">
                                        <div className="bg-[#6D182F] rounded-full p-3 flex-shrink-0">
                                            <MapPin className="h-6 w-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 mb-1">Address</h3>
                                            <p className="text-gray-700">
                                                KENRAIL Towers, Westlands<br />
                                                Nairobi, Kenya
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="bg-[#6D182F] rounded-full p-3 flex-shrink-0">
                                            <Phone className="h-6 w-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 mb-1">Phone</h3>
                                            <p className="text-gray-700">
                                                <a href="tel:+254700004499" className="hover:text-[#6D182F]">
                                                    +254 700 004499
                                                </a>
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="bg-[#6D182F] rounded-full p-3 flex-shrink-0">
                                            <Mail className="h-6 w-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 mb-1">Email</h3>
                                            <p className="text-gray-700">
                                                <a href="mailto:info@californiawineskenya.com" className="hover:text-[#6D182F]">
                                                    info@californiawineskenya.com
                                                </a>
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="bg-[#6D182F] rounded-full p-3 flex-shrink-0">
                                            <Clock className="h-6 w-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 mb-1">Business Hours</h3>
                                            <p className="text-gray-700">
                                                Monday - Saturday: 9:00 AM - 8:00 PM<br />
                                                Sunday: 11:00 AM - 6:00 PM
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Contact Form */}
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Send us a Message</h2>
                            {flash?.success && (
                                <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
                                    {flash.success}
                                </div>
                            )}
                            <form onSubmit={submit} className="space-y-4">
                                <div>
                                    <Label htmlFor="name">Name *</Label>
                                    <Input
                                        id="name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        required
                                        className="mt-1"
                                    />
                                    {errors.name && (
                                        <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="email">Email *</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        required
                                        className="mt-1"
                                    />
                                    {errors.email && (
                                        <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="phone">Phone</Label>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        className="mt-1"
                                    />
                                    {errors.phone && (
                                        <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="subject">Subject *</Label>
                                    <Input
                                        id="subject"
                                        type="text"
                                        value={data.subject}
                                        onChange={(e) => setData('subject', e.target.value)}
                                        required
                                        className="mt-1"
                                    />
                                    {errors.subject && (
                                        <p className="mt-1 text-sm text-red-600">{errors.subject}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="message">Message *</Label>
                                    <Textarea
                                        id="message"
                                        value={data.message}
                                        onChange={(e) => setData('message', e.target.value)}
                                        required
                                        rows={5}
                                        className="mt-1"
                                    />
                                    {errors.message && (
                                        <p className="mt-1 text-sm text-red-600">{errors.message}</p>
                                    )}
                                </div>

                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full bg-[#6D182F] hover:bg-[#5a1426]"
                                >
                                    {processing ? 'Sending...' : 'Send Message'}
                                </Button>
                            </form>
                        </div>
                    </div>

                    {/* Map Section */}
                    <div className="mt-12">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Find Us</h2>
                        <div className="rounded-lg overflow-hidden shadow-lg">
                            <iframe
                                src="https://maps.google.com/maps?cid=16177912270145755521&output=embed"
                                width="100%"
                                height="400"
                                style={{ border: 0 }}
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                title="California Wines by Rose Location - KENRAIL Towers, Westlands, Nairobi"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}

