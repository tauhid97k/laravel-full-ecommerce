import { Head } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { ReserveTableForm } from '@/components/reserve-table-form';
import { Wine, Package, Heart, MapPin, Clock, Phone, MapPinned } from 'lucide-react';

interface GuestOption {
    value: number;
    label: string;
}

interface OccasionOption {
    value: string;
    label: string;
}

interface OperatingHour {
    open: string;
    close: string;
    is_open: boolean;
}

interface ReservationSettings {
    enabled: boolean;
    captcha_enabled: boolean;
    recaptcha_site_key: string;
    max_advance_days: number;
    slot_duration_minutes: number;
    operating_hours: Record<string, OperatingHour>;
    contact_phones: string;
    location_text: string;
    notice_text: string;
    sidebar_content: string;
}

interface Props {
    reservationSettings?: ReservationSettings;
    guestOptions?: GuestOption[];
    occasionOptions?: OccasionOption[];
}

export default function WineLounge({
    reservationSettings,
    guestOptions = [],
    occasionOptions = []
}: Props) {
    const features = [
        {
            icon: Wine,
            title: 'Expert Sommeliers',
            description: 'Guided tastings from certified wine experts.',
        },
        {
            icon: Package,
            title: 'Premium Selection',
            description: 'Handpicked California wines and gourmet pairings.',
        },
        {
            icon: Heart,
            title: 'Intimate Ambience',
            description: 'Cozy, refined, and perfect for small gatherings.',
        },
        {
            icon: MapPin,
            title: 'Prime Location',
            description: 'Easily accessible in the heart of Nairobi.',
        },
    ];

    return (
        <PublicLayout>
            <Head title="Wine Lounge Experience">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600"
                    rel="stylesheet"
                />
            </Head>

            {/* Hero Section */}
            <section className="relative h-[400px] md:h-[500px] overflow-hidden">
                <img
                    src="/images/wine-lounge-hero.jpg"
                    alt="Wine Lounge"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        (e.target as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=1600&h=800&fit=crop';
                    }}
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <div className="text-center text-white">
                        <h1 className="text-4xl md:text-6xl font-bold mb-4">Wine Lounge</h1>
                        <p className="text-xl md:text-2xl">Experience the Essence of Wine Culture</p>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <section className=" py-12 lg:py-16 relative overflow-hidden">
                {/* Decorative Grape Leaf */}
                <div className="absolute top-0 right-0 w-64 h-64 opacity-5 pointer-events-none">
                    <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            d="M100 20 C80 20, 60 30, 50 50 C40 70, 45 90, 60 100 C75 110, 90 105, 100 100 C110 105, 125 110, 140 100 C155 90, 160 70, 150 50 C140 30, 120 20, 100 20 Z"
                            stroke="#6D182F"
                            strokeWidth="2"
                            fill="none"
                        />
                    </svg>
                </div>

                <div className="container mx-auto px-4">
                    {/* Section Header */}
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3">
                            Wine Lounge Experience
                        </h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Reserve your table for an unforgettable wine tasting experience
                        </p>
                    </div>

                    {/* Two Column Layout */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center mb-16">
                        {/* Left Column - Image */}
                        <div className="relative h-[400px] lg:h-[500px] rounded-lg overflow-hidden shadow-lg">
                            <img
                                src="/images/wine-lounge.jpg"
                                alt="Wine Lounge"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                        'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800&h=600&fit=crop';
                                }}
                            />
                        </div>

                        {/* Right Column - Content */}
                        <div className="space-y-6">
                            {/* Heading */}
                            <h3 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">
                                Experience the Essence of Wine Culture
                            </h3>

                            {/* Description */}
                            <p className="text-lg text-gray-600 leading-relaxed">
                                Step into our exclusive Wine Lounge—where sophistication meets flavor. Enjoy curated tastings, intimate gatherings, and a journey through California's finest wines right here in Kenya.
                            </p>

                            {/* Key Features */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                                {features.map((feature, index) => {
                                    const Icon = feature.icon;
                                    return (
                                        <div key={index} className="flex items-start gap-4">
                                            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[#6D182F]/10 flex items-center justify-center">
                                                <Icon className="h-6 w-6 text-[#6D182F]" />
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-gray-900 mb-1">
                                                    {feature.title}
                                                </h4>
                                                <p className="text-sm text-gray-600">
                                                    {feature.description}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Reserve Table Section - Two Column Layout */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left Column - Form */}
                        <div className="lg:col-span-2 bg-white rounded-lg shadow-lg p-6 md:p-8">
                            <h3 className="text-2xl font-bold text-[#6D182F] mb-6">
                                Reserve a Table
                            </h3>
                            <ReserveTableForm
                                settings={reservationSettings}
                                guestOptions={guestOptions}
                                occasionOptions={occasionOptions}
                            />
                        </div>

                        {/* Right Column - Info Sidebar */}
                        <div className="space-y-6">
                            {/* Opening Hours */}
                            {reservationSettings?.operating_hours && (
                                <div className="bg-white rounded-lg shadow-lg p-6">
                                    <h4 className="text-xl font-bold text-[#6D182F] mb-4 flex items-center gap-2">
                                        <Clock className="h-5 w-5" />
                                        Opening Hours:
                                    </h4>
                                    <div className="space-y-2">
                                        {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => {
                                            const hours = reservationSettings.operating_hours[day];
                                            if (!hours) return null;

                                            const formatTime = (time: string) => {
                                                const [h, m] = time.split(':');
                                                const hour = parseInt(h);
                                                const ampm = hour >= 12 ? 'PM' : 'AM';
                                                const hour12 = hour % 12 || 12;
                                                return `${hour12}:${m} ${ampm}`;
                                            };

                                            return (
                                                <div key={day} className="flex justify-between text-sm">
                                                    <span className="font-medium uppercase text-gray-700">
                                                        {day}
                                                    </span>
                                                    <span className="text-[#6D182F]">
                                                        {hours.is_open
                                                            ? `${formatTime(hours.open)} - ${formatTime(hours.close)}`
                                                            : 'Closed'
                                                        }
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Max Duration Note */}
                                    {reservationSettings?.slot_duration_minutes && (
                                        <p className="mt-4 text-sm text-gray-600 border-t pt-4">
                                            Reservations will have a maximum duration of{' '}
                                            <strong>{Math.floor(reservationSettings.slot_duration_minutes / 60)}</strong>
                                            {reservationSettings.slot_duration_minutes % 60 > 0 && (
                                                <> hours {reservationSettings.slot_duration_minutes % 60} minutes</>
                                            )}
                                            {reservationSettings.slot_duration_minutes % 60 === 0 && ' hours'}.
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Contact Info */}
                            {reservationSettings?.contact_phones && (
                                <div className="bg-white rounded-lg shadow-lg p-6">
                                    <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                                        <Phone className="h-4 w-4 text-[#6D182F]" />
                                        Contact us on:
                                    </h4>
                                    <p className="text-gray-700">
                                        {reservationSettings.contact_phones}
                                    </p>
                                </div>
                            )}

                            {/* Location */}
                            {reservationSettings?.location_text && (
                                <div className="bg-white rounded-lg shadow-lg p-6">
                                    <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                                        <MapPinned className="h-4 w-4 text-[#6D182F]" />
                                        Location
                                    </h4>
                                    <p className="text-gray-700">
                                        {reservationSettings.location_text}
                                    </p>
                                </div>
                            )}

                            {/* Special Notice */}
                            {reservationSettings?.notice_text && (
                                <div className="bg-[#6D182F]/5 border border-[#6D182F]/20 rounded-lg p-6 text-center">
                                    <p className="text-2xl font-bold text-[#6D182F] italic">
                                        {reservationSettings.notice_text}
                                    </p>
                                </div>
                            )}

                            {/* Custom Sidebar Content */}
                            {reservationSettings?.sidebar_content && (
                                <div className="bg-white rounded-lg shadow-lg p-6">
                                    <div
                                        className="prose prose-sm max-w-none prose-headings:text-[#6D182F] prose-a:text-[#6D182F]"
                                        dangerouslySetInnerHTML={{ __html: reservationSettings.sidebar_content }}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}

