import { Link } from '@inertiajs/react';
import { MapPin, Phone, Mail, Twitter, Instagram } from 'lucide-react';
import { home } from '@/routes';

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
    return (
        <footer className="bg-[#1B2430] text-white">
            <div className="container mx-auto px-4 py-12">
                {/* Top Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-white/20">
                    {/* Left Side - Company Information */}
                    <div className="lg:col-span-1 space-y-4">
                        {/* Logo */}
                        <Link href={home()} className="inline-block">
                            <div className="border border-white p-4 inline-block">
                                <div className="flex flex-col items-center">
                                    {/* Wine Glass with C */}
                                    <div className="relative w-16 h-16 mb-2">
                                        <svg
                                            width="64"
                                            height="64"
                                            viewBox="0 0 64 64"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            {/* Wine Glass Outline */}
                                            <path
                                                d="M20 10V22C20 26.4183 23.5817 30 28 30C32.4183 30 36 26.4183 36 22V10"
                                                stroke="white"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                            />
                                            <path
                                                d="M16 30V48C16 50.2091 17.7909 52 20 52H36C38.2091 52 40 50.2091 40 48V30"
                                                stroke="white"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                            />
                                            {/* Letter C inside */}
                                            <path
                                                d="M26 20C24.5 20 23 20.5 22 21.5C21 22.5 20.5 24 20.5 25.5C20.5 27 21 28.5 22 29.5C23 30.5 24.5 31 26 31"
                                                stroke="white"
                                                strokeWidth="1.5"
                                                fill="none"
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                    </div>
                                    <div className="text-center">
                                        <div className="font-bold text-lg">California</div>
                                        <div className="text-sm font-light">WINES BY ROSE</div>
                                    </div>
                                </div>
                            </div>
                        </Link>

                        {/* Description */}
                        <p className="text-sm text-white/90 leading-relaxed">
                            Kenya's premier destination for premium wines and unforgettable wine
                            experiences. Curating the world's finest selections since 2010.
                        </p>

                        {/* Contact Information */}
                        <div className="space-y-3">
                            <div className="flex items-start gap-3">
                                <MapPin className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
                                <span className="text-sm text-white/90">
                                    Vino Luxe Lounge, Westlands
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Phone className="w-5 h-5 text-white flex-shrink-0" />
                                <span className="text-sm text-white/90">+254 700 004499</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Mail className="w-5 h-5 text-white flex-shrink-0" />
                                <span className="text-sm text-white/90">
                                    info@californiawineskenya.com
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Right Side - Navigation Links */}
                    <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Shop Column */}
                        <div>
                            <h3 className="font-bold text-white mb-4">Shop</h3>
                            <ul className="space-y-2">
                                <li>
                                    <Link
                                        href="#"
                                        className="text-sm text-white/90 hover:text-white transition-colors"
                                    >
                                        Reds
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="#"
                                        className="text-sm text-white/90 hover:text-white transition-colors"
                                    >
                                        Whites
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="#"
                                        className="text-sm text-white/90 hover:text-white transition-colors"
                                    >
                                        Rosé
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="#"
                                        className="text-sm text-white/90 hover:text-white transition-colors"
                                    >
                                        Sweet
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="#"
                                        className="text-sm text-white/90 hover:text-white transition-colors"
                                    >
                                        Wine Gifts
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="#"
                                        className="text-sm text-white/90 hover:text-white transition-colors"
                                    >
                                        Wholesale
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Company Column */}
                        <div>
                            <h3 className="font-bold text-white mb-4">Company</h3>
                            <ul className="space-y-2">
                                <li>
                                    <Link
                                        href="#"
                                        className="text-sm text-white/90 hover:text-white transition-colors"
                                    >
                                        About Us
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="#"
                                        className="text-sm text-white/90 hover:text-white transition-colors"
                                    >
                                        Wine Lounge
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="#"
                                        className="text-sm text-white/90 hover:text-white transition-colors"
                                    >
                                        Events
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="#"
                                        className="text-sm text-white/90 hover:text-white transition-colors"
                                    >
                                        Blog
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="#"
                                        className="text-sm text-white/90 hover:text-white transition-colors"
                                    >
                                        Find Our Wine
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Support Column */}
                        <div>
                            <h3 className="font-bold text-white mb-4">Support</h3>
                            <ul className="space-y-2">
                                <li>
                                    <Link
                                        href="#"
                                        className="text-sm text-white/90 hover:text-white transition-colors"
                                    >
                                        Contact Us
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="#"
                                        className="text-sm text-white/90 hover:text-white transition-colors"
                                    >
                                        Delivery Info
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="#"
                                        className="text-sm text-white/90 hover:text-white transition-colors"
                                    >
                                        Returns & Refunds
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="#"
                                        className="text-sm text-white/90 hover:text-white transition-colors"
                                    >
                                        FAQs
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Bottom Section */}
                <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-6">
                    {/* Left Side */}
                    <div className="flex flex-col md:flex-row items-center gap-6">
                        <div className="flex flex-col gap-3">
                            <span className="text-sm text-white font-medium">We Accept</span>
                            <div className="flex items-center gap-3">
                                {/* VISA Logo */}
                                <div className="bg-white rounded px-4 py-2.5 flex items-center justify-center">
                                    <span className="text-[#1434CB] font-bold text-base tracking-wider">
                                        VISA
                                    </span>
                                </div>
                                {/* MasterCard Logo */}
                                <div className="bg-white rounded px-4 py-2.5 flex items-center justify-center">
                                    <div className="flex items-center gap-1.5">
                                        <div className="relative">
                                            <div className="w-7 h-7 bg-[#EB001B] rounded-full"></div>
                                            <div className="w-7 h-7 bg-[#F79E1B] rounded-full -ml-3.5 opacity-80"></div>
                                        </div>
                                        <span className="text-[#EB001B] font-bold text-xs ml-1">
                                            MasterCard
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="text-sm text-white/90">
                            © 2024 California Wines by Rose. All rights reserved.
                        </div>
                    </div>

                    {/* Right Side - Social Media */}
                    <div className="flex flex-col items-center md:items-end gap-3">
                        <span className="text-sm text-white font-medium">Follow Us</span>
                        <div className="flex items-center gap-3">
                            {/* Twitter/X */}
                            <a
                                href="#"
                                className="w-10 h-10 bg-white rounded-full border-2 border-[#1B2430] flex items-center justify-center hover:opacity-80 transition-opacity"
                            >
                                <Twitter className="w-5 h-5 text-[#1B2430]" />
                            </a>
                            {/* Instagram */}
                            <a
                                href="#"
                                className="w-10 h-10 bg-white rounded-full border-2 border-[#1B2430] flex items-center justify-center hover:opacity-80 transition-opacity"
                            >
                                <Instagram className="w-5 h-5 text-[#1B2430]" />
                            </a>
                            {/* Pinterest */}
                            <a
                                href="#"
                                className="w-10 h-10 bg-white rounded-full border-2 border-[#1B2430] flex items-center justify-center hover:opacity-80 transition-opacity"
                            >
                                <PinterestIcon className="w-5 h-5 text-[#1B2430]" />
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}

