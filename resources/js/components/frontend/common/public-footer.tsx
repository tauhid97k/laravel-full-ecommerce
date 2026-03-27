import { home } from '@/routes';
import { Link, usePage } from '@inertiajs/react';
import { Instagram, Mail, MapPin, Phone, Twitter, Facebook, Linkedin, Youtube } from 'lucide-react';
import type { CmsData } from '@/types/cms';

// Pinterest Icon Component
const PinterestIcon = ({ className }: { className?: string }) => (
    <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.237 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.599-.299-1.484c0-1.388.806-2.425 1.809-2.425.853 0 1.264.64 1.264 1.408 0 .858-.546 2.14-.828 3.33-.236.995.499 1.807 1.481 1.807 1.778 0 3.144-1.874 3.144-4.58 0-2.393-1.72-4.068-4.177-4.068-2.845 0-4.515 2.135-4.515 4.34 0 .859.331 1.781.745 2.281a.3.3 0 0 1 .069.288l-.278 1.133c-.044.183-.145.223-.334.135-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.527-2.292-1.155l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.523 0 10-4.477 10-10S17.523 2 12 2z" />
    </svg>
);

export function PublicFooter() {
    const { cms } = usePage<{ cms?: CmsData }>().props;

    // Get footer content from CMS or use defaults
    const description = cms?.settings?.footer_description || "Kenya's premier destination for premium wines and unforgettable wine experiences. Curating the world's finest selections since 2010.";
    const address = cms?.settings?.contact_address || 'Vino Luxe Lounge, Westlands';
    const phone = cms?.settings?.contact_phone || '+254 700 004499';
    const email = cms?.settings?.contact_email || 'info@californiawineskenya.com';
    const copyright = cms?.settings?.footer_copyright || `© ${new Date().getFullYear()} California Wines Kenya. All rights reserved.`;
    const logo = cms?.settings?.site_logo_white || '/images/white-logo.png';

    // Social media links from CMS
    const socialFacebook = cms?.settings?.social_facebook || '';
    const socialInstagram = cms?.settings?.social_instagram || '';
    const socialTwitter = cms?.settings?.social_twitter || '';
    const socialPinterest = cms?.settings?.social_pinterest || '';
    const socialLinkedin = cms?.settings?.social_linkedin || '';
    const socialYoutube = cms?.settings?.social_youtube || '';

    return (
        <footer className="bg-[#141313] text-white">
            <div className="container mx-auto max-w-6xl px-4 py-8 md:py-12">
                {/* Top Section */}
                <div className="grid grid-cols-1 gap-6 md:gap-8 border-b border-white/20 pb-6 md:pb-8 lg:grid-cols-5">
                    {/* Left Side - Company Information */}
                    <div className="space-y-3 md:space-y-4 lg:col-span-2">
                        {/* Logo */}
                        <Link href={home()} className="inline-block">
                            <img
                                src={logo}
                                alt="Logo"
                                className="h-auto w-16 md:w-20"
                            />
                        </Link>

                        {/* Description */}
                        <p className="text-sm leading-relaxed text-white/90">
                            {description}
                        </p>

                        {/* Contact Information */}
                        <div className="space-y-2 md:space-y-3">
                            <div className="flex items-start gap-3">
                                <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-white" />
                                <span className="text-sm text-white/90">
                                    {address}
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Phone className="h-5 w-5 flex-shrink-0 text-white" />
                                <span className="text-sm text-white/90">
                                    {phone}
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Mail className="h-5 w-5 flex-shrink-0 text-white" />
                                <span className="text-sm text-white/90">
                                    {email}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Right Side - Navigation Links */}
                    <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:col-span-3">
                        {/* Shop Column */}
                        <div>
                            <h3 className="mb-4 font-bold text-white">Shop</h3>
                            <ul className="space-y-2">
                                <li>
                                    <Link
                                        href="/reds"
                                        className="text-sm text-white/90 transition-colors hover:text-white"
                                    >
                                        Reds
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/whites"
                                        className="text-sm text-white/90 transition-colors hover:text-white"
                                    >
                                        Whites
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/rose"
                                        className="text-sm text-white/90 transition-colors hover:text-white"
                                    >
                                        Rosé
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/sweet"
                                        className="text-sm text-white/90 transition-colors hover:text-white"
                                    >
                                        Sweet
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/wine-gifts"
                                        className="text-sm text-white/90 transition-colors hover:text-white"
                                    >
                                        Wine Gifts
                                    </Link>
                                </li>
                                {/* <li>
                                    <Link
                                        href="/wholesale"
                                        className="text-sm text-white/90 transition-colors hover:text-white"
                                    >
                                        Wholesale
                                    </Link>
                                </li> */}
                            </ul>
                        </div>

                        {/* Company Column */}
                        <div>
                            <h3 className="mb-4 font-bold text-white">
                                Company
                            </h3>
                            <ul className="space-y-2">
                                <li>
                                    <Link
                                        href="/about"
                                        className="text-sm text-white/90 transition-colors hover:text-white"
                                    >
                                        About Us
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/wine-lounge"
                                        className="text-sm text-white/90 transition-colors hover:text-white"
                                    >
                                        Wine Lounge
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/events"
                                        className="text-sm text-white/90 transition-colors hover:text-white"
                                    >
                                        Events
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/blogs"
                                        className="text-sm text-white/90 transition-colors hover:text-white"
                                    >
                                        Blog
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="#"
                                        className="text-sm text-white/90 transition-colors hover:text-white"
                                    >
                                        Find Our Wine
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Support Column */}
                        <div>
                            <h3 className="mb-4 font-bold text-white">
                                Support
                            </h3>
                            <ul className="space-y-2">
                                <li>
                                    <Link
                                        href="/contact"
                                        className="text-sm text-white/90 transition-colors hover:text-white"
                                    >
                                        Contact Us
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/delivery"
                                        className="text-sm text-white/90 transition-colors hover:text-white"
                                    >
                                        Delivery Info
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/refund"
                                        className="text-sm text-white/90 transition-colors hover:text-white"
                                    >
                                        Returns & Refunds
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/faqs"
                                        className="text-sm text-white/90 transition-colors hover:text-white"
                                    >
                                        FAQs
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Bottom Section */}
                <div className="flex flex-col items-start justify-between gap-4 md:gap-6 pt-6 md:pt-8 md:flex-row">
                    {/* Left Side */}
                    <div className="flex flex-col items-center md:items-start gap-4 md:gap-6 md:flex-row">
                        <div className="flex flex-col gap-2 md:gap-3">
                            <span className="text-base uppercase font-medium text-white">
                                MPESA
                            </span>
                            <div className="inline-block">
                                <img
                                    src="/images/mpesa.jpg"
                                    alt="MPESA"
                                    className="h-8 md:h-20 w-auto"
                                />
                            </div>
                        </div>
                        <div className="flex flex-col gap-2 md:gap-3">
                            <span className="text-base uppercase font-medium text-white">
                                We Accept
                            </span>
                            <div className="inline-block rounded bg-white p-1.5 md:p-2">
                                <img
                                    src="/images/payment-method.png"
                                    alt="Visa"
                                    className="h-8 md:h-10 w-auto"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Right Side - Social Media */}
                    <div className="flex flex-col items-center gap-2 md:gap-3 md:items-end">
                        <span className="text-base uppercase font-medium text-white">
                            Follow Us
                        </span>
                        <div className="flex items-center gap-2 md:gap-3">
                            {/* Facebook */}
                            {socialFacebook && (
                                <a
                                    href={socialFacebook}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-full border-2 border-[#1B2430] bg-white transition-opacity hover:opacity-80"
                                >
                                    <Facebook className="h-4 w-4 md:h-5 md:w-5 text-[#1B2430]" />
                                </a>
                            )}
                            {/* Instagram */}
                            {socialInstagram && (
                                <a
                                    href={socialInstagram}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-full border-2 border-[#1B2430] bg-white transition-opacity hover:opacity-80"
                                >
                                    <Instagram className="h-4 w-4 md:h-5 md:w-5 text-[#1B2430]" />
                                </a>
                            )}
                            {/* Twitter/X */}
                            {socialTwitter && (
                                <a
                                    href={socialTwitter}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-full border-2 border-[#1B2430] bg-white transition-opacity hover:opacity-80"
                                >
                                    <Twitter className="h-4 w-4 md:h-5 md:w-5 text-[#1B2430]" />
                                </a>
                            )}
                            {/* Pinterest */}
                            {socialPinterest && (
                                <a
                                    href={socialPinterest}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-full border-2 border-[#1B2430] bg-white transition-opacity hover:opacity-80"
                                >
                                    <PinterestIcon className="h-4 w-4 md:h-5 md:w-5 text-[#1B2430]" />
                                </a>
                            )}
                            {/* LinkedIn */}
                            {socialLinkedin && (
                                <a
                                    href={socialLinkedin}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-full border-2 border-[#1B2430] bg-white transition-opacity hover:opacity-80"
                                >
                                    <Linkedin className="h-4 w-4 md:h-5 md:w-5 text-[#1B2430]" />
                                </a>
                            )}
                            {/* YouTube */}
                            {socialYoutube && (
                                <a
                                    href={socialYoutube}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-full border-2 border-[#1B2430] bg-white transition-opacity hover:opacity-80"
                                >
                                    <Youtube className="h-4 w-4 md:h-5 md:w-5 text-[#1B2430]" />
                                </a>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex flex-col items-center gap-3 md:gap-4 text-xs md:text-sm text-white/90 md:flex-row justify-center mt-4 md:mt-6">
                    <div>
                        {copyright}
                    </div>
                    <div className="flex items-center gap-3 md:gap-4 flex-wrap justify-center">
                        <Link
                            href="/terms"
                            className="transition-colors hover:text-white"
                        >
                            Terms & Conditions
                        </Link>
                        <Link
                            href="/privacy"
                            className="transition-colors hover:text-white"
                        >
                            Privacy Policy
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
