import { router, usePage } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { Button } from '@/components/ui/button';
import { type SharedData } from '@/types';
import { Gift, AlertCircle, CheckCircle, LogIn } from 'lucide-react';
import { SEOHead } from '@/components/seo-head';
import { Link } from '@inertiajs/react';

interface GiftCardInfo {
    formatted_original_amount: string;
    gift_message: string | null;
    purchaser_name: string;
    expires_at: string | null;
}

interface Props {
    giftCard?: GiftCardInfo;
    token: string;
    error?: string;
    needsAuth?: boolean;
}

export default function GiftCardClaim({ giftCard, token, error, needsAuth }: Props) {
    const { auth } = usePage<SharedData>().props;

    const handleClaim = () => {
        router.post('/claim-gift', { token });
    };

    return (
        <PublicLayout>
            <SEOHead title="Claim Your Gift Card" />

            <div className="container mx-auto px-4 py-16">
                <div className="max-w-lg mx-auto">
                    {/* Error State */}
                    {error && (
                        <div className="text-center">
                            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <AlertCircle className="h-10 w-10 text-red-500" />
                            </div>
                            <h1 className="text-2xl font-bold text-gray-900 mb-4">
                                Unable to Claim Gift Card
                            </h1>
                            <p className="text-gray-600 mb-8">{error}</p>
                            <Link href="/gifting">
                                <Button className="bg-[#6D182F] hover:bg-[#5a1426] text-white">
                                    Browse Gift Cards
                                </Button>
                            </Link>
                        </div>
                    )}

                    {/* Needs Authentication */}
                    {!error && needsAuth && giftCard && (
                        <div className="text-center">
                            <div className="w-24 h-24 bg-gradient-to-br from-[#6D182F] to-[#A42062] rounded-full flex items-center justify-center mx-auto mb-6">
                                <Gift className="h-12 w-12 text-white" />
                            </div>
                            <h1 className="text-2xl font-bold text-gray-900 mb-2">
                                You've Received a Gift Card!
                            </h1>
                            <p className="text-gray-600 mb-6">
                                From: <span className="font-semibold">{giftCard.purchaser_name}</span>
                            </p>

                            {/* Gift Card Preview */}
                            <div className="bg-gradient-to-br from-[#6D182F] to-[#A42062] rounded-2xl p-8 text-white mb-6">
                                <Gift className="h-12 w-12 mx-auto mb-4 opacity-80" />
                                <div className="text-3xl font-bold mb-2">
                                    {giftCard.formatted_original_amount}
                                </div>
                                <div className="text-sm opacity-80">Gift Card</div>
                                {giftCard.gift_message && (
                                    <div className="mt-4 p-4 bg-white/10 rounded-lg text-sm italic">
                                        "{giftCard.gift_message}"
                                    </div>
                                )}
                            </div>

                            {giftCard.expires_at && (
                                <p className="text-sm text-gray-500 mb-6">
                                    Expires: {new Date(giftCard.expires_at).toLocaleDateString()}
                                </p>
                            )}

                            <p className="text-gray-600 mb-6">
                                Please log in or create an account to claim your gift card.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                <Link href={`/login?redirect=/claim-gift?token=${token}`}>
                                    <Button className="w-full sm:w-auto bg-[#6D182F] hover:bg-[#5a1426] text-white">
                                        <LogIn className="h-4 w-4 mr-2" />
                                        Log In to Claim
                                    </Button>
                                </Link>
                                <Link href={`/register?redirect=/claim-gift?token=${token}`}>
                                    <Button variant="outline" className="w-full sm:w-auto border-[#6D182F] text-[#6D182F]">
                                        Create Account
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    )}

                    {/* Ready to Claim (Authenticated) */}
                    {!error && !needsAuth && giftCard && auth?.user && (
                        <div className="text-center">
                            <div className="w-24 h-24 bg-gradient-to-br from-[#6D182F] to-[#A42062] rounded-full flex items-center justify-center mx-auto mb-6">
                                <Gift className="h-12 w-12 text-white" />
                            </div>
                            <h1 className="text-2xl font-bold text-gray-900 mb-2">
                                Claim Your Gift Card
                            </h1>
                            <p className="text-gray-600 mb-6">
                                From: <span className="font-semibold">{giftCard.purchaser_name}</span>
                            </p>

                            {/* Gift Card Preview */}
                            <div className="bg-gradient-to-br from-[#6D182F] to-[#A42062] rounded-2xl p-8 text-white mb-6">
                                <Gift className="h-12 w-12 mx-auto mb-4 opacity-80" />
                                <div className="text-3xl font-bold mb-2">
                                    {giftCard.formatted_original_amount}
                                </div>
                                <div className="text-sm opacity-80">Gift Card</div>
                                {giftCard.gift_message && (
                                    <div className="mt-4 p-4 bg-white/10 rounded-lg text-sm italic">
                                        "{giftCard.gift_message}"
                                    </div>
                                )}
                            </div>

                            {giftCard.expires_at && (
                                <p className="text-sm text-gray-500 mb-6">
                                    Expires: {new Date(giftCard.expires_at).toLocaleDateString()}
                                </p>
                            )}

                            <p className="text-gray-600 mb-6">
                                This gift card will be added to your account: <strong>{auth.user.email}</strong>
                            </p>

                            <Button
                                onClick={handleClaim}
                                className="w-full sm:w-auto bg-[#FFD89B] hover:bg-[#CA943E] text-[#6D182F] font-bold px-8 py-3 text-lg"
                            >
                                <CheckCircle className="h-5 w-5 mr-2" />
                                Claim Gift Card
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}
