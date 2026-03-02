import UserLayout from '@/layouts/user-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Gift, ArrowLeft, Clock, CreditCard, ShoppingBag } from 'lucide-react';
import { Link } from '@inertiajs/react';

interface Transaction {
    id: string;
    type: string;
    type_display: string;
    amount: number;
    formatted_amount: string;
    balance_after: number;
    formatted_balance_after: string;
    order_number: string | null;
    created_at: string;
}

interface GiftCardDetails {
    id: string;
    code: string;
    original_amount: number;
    balance: number;
    used_amount: number;
    formatted_original_amount: string;
    formatted_balance: string;
    formatted_used_amount: string;
    status: string;
    is_usable: boolean;
    is_expired: boolean;
    is_gift: boolean;
    gift_message: string | null;
    is_owned: boolean;
    is_purchased: boolean;
    from: string;
    recipient_email: string | null;
    recipient_name: string | null;
    expires_at: string | null;
    claimed_at: string | null;
    created_at: string;
    transactions: Transaction[];
}

interface Props {
    giftCard: GiftCardDetails;
}

function getStatusBadge(status: string, isExpired: boolean) {
    if (isExpired) {
        return <Badge variant="destructive">Expired</Badge>;
    }

    switch (status) {
        case 'claimed':
            return <Badge className="bg-green-100 text-green-800">Available</Badge>;
        case 'partially_used':
            return <Badge className="bg-blue-100 text-blue-800">Partially Used</Badge>;
        case 'fully_used':
            return <Badge variant="secondary">Fully Used</Badge>;
        case 'active':
            return <Badge className="bg-yellow-100 text-yellow-800">Pending Claim</Badge>;
        case 'cancelled':
            return <Badge variant="destructive">Cancelled</Badge>;
        default:
            return <Badge variant="outline">{status}</Badge>;
    }
}

function getTransactionIcon(type: string) {
    switch (type) {
        case 'issue':
            return <Gift className="h-4 w-4 text-green-600" />;
        case 'redeem':
            return <ShoppingBag className="h-4 w-4 text-red-600" />;
        case 'refund_redeem':
            return <CreditCard className="h-4 w-4 text-blue-600" />;
        default:
            return <Clock className="h-4 w-4 text-gray-600" />;
    }
}

export default function UserGiftCardShow({ giftCard }: Props) {
    const usagePercentage = ((giftCard.original_amount - giftCard.balance) / giftCard.original_amount) * 100;

    return (
        <UserLayout>
            <div className="space-y-6">
                {/* Back Button */}
                <Link
                    href="/user/gifting"
                    className="inline-flex items-center text-[#6D182F] hover:text-[#A42062]"
                >
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Back to Gift Cards
                </Link>

                {/* Gift Card Header */}
                <div className="bg-gradient-to-r from-[#6D182F] to-[#A42062] rounded-2xl p-6 text-white">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center">
                                <Gift className="h-8 w-8" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold">Gift Card</h1>
                                <p className="text-white/80 font-mono">{giftCard.code}</p>
                            </div>
                        </div>
                        {getStatusBadge(giftCard.status, giftCard.is_expired)}
                    </div>

                    <div className="mt-6 grid grid-cols-3 gap-4">
                        <div>
                            <div className="text-white/60 text-sm">Original Value</div>
                            <div className="text-xl font-bold">{giftCard.formatted_original_amount}</div>
                        </div>
                        <div>
                            <div className="text-white/60 text-sm">Used</div>
                            <div className="text-xl font-bold">{giftCard.formatted_used_amount}</div>
                        </div>
                        <div>
                            <div className="text-white/60 text-sm">Remaining</div>
                            <div className="text-xl font-bold">{giftCard.formatted_balance}</div>
                        </div>
                    </div>

                    {/* Usage Bar */}
                    <div className="mt-4">
                        <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-white rounded-full transition-all"
                                style={{ width: `${100 - usagePercentage}%` }}
                            />
                        </div>
                        <div className="flex justify-between text-xs text-white/60 mt-1">
                            <span>{usagePercentage.toFixed(0)}% used</span>
                            <span>{(100 - usagePercentage).toFixed(0)}% remaining</span>
                        </div>
                    </div>
                </div>

                {/* Gift Card Details */}
                <div className="grid md:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {giftCard.is_owned && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500">From</span>
                                    <span className="font-medium">{giftCard.from}</span>
                                </div>
                            )}
                            {giftCard.is_purchased && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Sent To</span>
                                    <span className="font-medium">{giftCard.recipient_name || giftCard.recipient_email}</span>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <span className="text-gray-500">Created</span>
                                <span>{new Date(giftCard.created_at).toLocaleDateString()}</span>
                            </div>
                            {giftCard.claimed_at && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Claimed</span>
                                    <span>{new Date(giftCard.claimed_at).toLocaleDateString()}</span>
                                </div>
                            )}
                            {giftCard.expires_at && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Expires</span>
                                    <span>{new Date(giftCard.expires_at).toLocaleDateString()}</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {giftCard.gift_message && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Gift Message</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="italic text-gray-600">"{giftCard.gift_message}"</p>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Transaction History */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Transaction History</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {giftCard.transactions.length > 0 ? (
                            <div className="space-y-4">
                                {giftCard.transactions.map((transaction) => (
                                    <div
                                        key={transaction.id}
                                        className="flex items-center justify-between py-3 border-b last:border-0"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                                                {getTransactionIcon(transaction.type)}
                                            </div>
                                            <div>
                                                <div className="font-medium">{transaction.type_display}</div>
                                                <div className="text-sm text-gray-500">
                                                    {new Date(transaction.created_at).toLocaleDateString()}
                                                    {transaction.order_number && (
                                                        <span className="ml-2">
                                                            • Order #{transaction.order_number}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className={`font-semibold ${
                                                transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'
                                            }`}>
                                                {transaction.formatted_amount}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                Balance: {transaction.formatted_balance_after}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500 text-center py-8">No transactions yet</p>
                        )}
                    </CardContent>
                </Card>

                {/* Action Buttons */}
                {giftCard.is_usable && (
                    <div className="flex justify-center">
                        <Link href="/shop">
                            <Button className="bg-[#6D182F] hover:bg-[#5a1426] text-white px-8">
                                <ShoppingBag className="h-4 w-4 mr-2" />
                                Use Gift Card - Shop Now
                            </Button>
                        </Link>
                    </div>
                )}
            </div>
        </UserLayout>
    );
}
