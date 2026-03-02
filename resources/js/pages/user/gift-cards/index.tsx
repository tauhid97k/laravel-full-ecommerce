import UserLayout from '@/layouts/user-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Gift, Send, ArrowRight, Clock, CheckCircle } from 'lucide-react';
import { Link } from '@inertiajs/react';

interface ReceivedGiftCard {
    id: string;
    code: string;
    original_amount: number;
    balance: number;
    formatted_original_amount: string;
    formatted_balance: string;
    status: string;
    is_usable: boolean;
    is_expired: boolean;
    is_gift: boolean;
    gift_message: string | null;
    from: string;
    expires_at: string | null;
    claimed_at: string | null;
    created_at: string;
}

interface PurchasedGiftCard {
    id: string;
    code: string;
    original_amount: number;
    balance: number;
    formatted_original_amount: string;
    formatted_balance: string;
    status: string;
    is_claimed: boolean;
    recipient_email: string | null;
    recipient_name: string | null;
    gift_message: string | null;
    expires_at: string | null;
    claimed_at: string | null;
    created_at: string;
}

interface Props {
    receivedGiftCards: ReceivedGiftCard[];
    purchasedGiftCards: PurchasedGiftCard[];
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

export default function UserGiftCardsIndex({ receivedGiftCards, purchasedGiftCards }: Props) {
    return (
        <UserLayout>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">My Gift Cards</h1>
                        <p className="text-gray-600">Manage your gift cards and view your balance</p>
                    </div>
                    <Link href="/gifting">
                        <Button className="bg-[#6D182F] hover:bg-[#5a1426] text-white">
                            <Gift className="h-4 w-4 mr-2" />
                            Buy Gift Card
                        </Button>
                    </Link>
                </div>

                <Tabs defaultValue="received" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 max-w-md">
                        <TabsTrigger value="received" className="flex items-center gap-2">
                            <Gift className="h-4 w-4" />
                            Received ({receivedGiftCards.length})
                        </TabsTrigger>
                        <TabsTrigger value="purchased" className="flex items-center gap-2">
                            <Send className="h-4 w-4" />
                            Sent ({purchasedGiftCards.length})
                        </TabsTrigger>
                    </TabsList>

                    {/* Received Gift Cards */}
                    <TabsContent value="received" className="mt-6">
                        {receivedGiftCards.length > 0 ? (
                            <div className="grid gap-4">
                                {receivedGiftCards.map((giftCard) => (
                                    <Card key={giftCard.id} className="overflow-hidden">
                                        <div className="flex">
                                            <div className="w-2 bg-gradient-to-b from-[#6D182F] to-[#A42062]" />
                                            <div className="flex-1 p-4">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-12 h-12 bg-gradient-to-br from-[#6D182F] to-[#A42062] rounded-lg flex items-center justify-center">
                                                            <Gift className="h-6 w-6 text-white" />
                                                        </div>
                                                        <div>
                                                            <div className="font-semibold text-gray-900">
                                                                {giftCard.formatted_original_amount} Gift Card
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                From: {giftCard.from}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {getStatusBadge(giftCard.status, giftCard.is_expired)}
                                                </div>

                                                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                                    <div>
                                                        <div className="text-gray-500">Balance</div>
                                                        <div className="font-semibold text-[#6D182F]">
                                                            {giftCard.formatted_balance}
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div className="text-gray-500">Code</div>
                                                        <div className="font-mono text-xs">{giftCard.code}</div>
                                                    </div>
                                                    {giftCard.expires_at && (
                                                        <div>
                                                            <div className="text-gray-500">Expires</div>
                                                            <div>{new Date(giftCard.expires_at).toLocaleDateString()}</div>
                                                        </div>
                                                    )}
                                                    <div className="flex items-end justify-end">
                                                        <Link href={`/user/gifting/${giftCard.id}`}>
                                                            <Button variant="outline" size="sm">
                                                                View Details
                                                                <ArrowRight className="h-4 w-4 ml-1" />
                                                            </Button>
                                                        </Link>
                                                    </div>
                                                </div>

                                                {giftCard.gift_message && (
                                                    <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm italic text-gray-600">
                                                        "{giftCard.gift_message}"
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <Card>
                                <CardContent className="py-12 text-center">
                                    <Gift className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                                    <h3 className="font-semibold text-gray-900 mb-2">No Gift Cards Yet</h3>
                                    <p className="text-gray-500 mb-4">
                                        You haven't received any gift cards yet.
                                    </p>
                                    <Link href="/gifting">
                                        <Button variant="outline">Browse Gift Cards</Button>
                                    </Link>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>

                    {/* Purchased/Sent Gift Cards */}
                    <TabsContent value="purchased" className="mt-6">
                        {purchasedGiftCards.length > 0 ? (
                            <div className="grid gap-4">
                                {purchasedGiftCards.map((giftCard) => (
                                    <Card key={giftCard.id} className="overflow-hidden">
                                        <div className="flex">
                                            <div className="w-2 bg-gradient-to-b from-[#FFD89B] to-[#CA943E]" />
                                            <div className="flex-1 p-4">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-12 h-12 bg-gradient-to-br from-[#FFD89B] to-[#CA943E] rounded-lg flex items-center justify-center">
                                                            <Send className="h-6 w-6 text-[#6D182F]" />
                                                        </div>
                                                        <div>
                                                            <div className="font-semibold text-gray-900">
                                                                {giftCard.formatted_original_amount} Gift Card
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                To: {giftCard.recipient_name || giftCard.recipient_email}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {giftCard.is_claimed ? (
                                                        <Badge className="bg-green-100 text-green-800">
                                                            <CheckCircle className="h-3 w-3 mr-1" />
                                                            Claimed
                                                        </Badge>
                                                    ) : (
                                                        <Badge className="bg-yellow-100 text-yellow-800">
                                                            <Clock className="h-3 w-3 mr-1" />
                                                            Pending
                                                        </Badge>
                                                    )}
                                                </div>

                                                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                                    <div>
                                                        <div className="text-gray-500">Remaining</div>
                                                        <div className="font-semibold">{giftCard.formatted_balance}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-gray-500">Sent On</div>
                                                        <div>{new Date(giftCard.created_at).toLocaleDateString()}</div>
                                                    </div>
                                                    {giftCard.claimed_at && (
                                                        <div>
                                                            <div className="text-gray-500">Claimed On</div>
                                                            <div>{new Date(giftCard.claimed_at).toLocaleDateString()}</div>
                                                        </div>
                                                    )}
                                                    <div className="flex items-end justify-end gap-2">
                                                        {!giftCard.is_claimed && (
                                                            <Button variant="outline" size="sm">
                                                                Resend Email
                                                            </Button>
                                                        )}
                                                        <Link href={`/user/gifting/${giftCard.id}`}>
                                                            <Button variant="outline" size="sm">
                                                                Details
                                                            </Button>
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <Card>
                                <CardContent className="py-12 text-center">
                                    <Send className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                                    <h3 className="font-semibold text-gray-900 mb-2">No Gift Cards Sent</h3>
                                    <p className="text-gray-500 mb-4">
                                        You haven't sent any gift cards yet.
                                    </p>
                                    <Link href="/gifting">
                                        <Button className="bg-[#6D182F] hover:bg-[#5a1426] text-white">
                                            <Gift className="h-4 w-4 mr-2" />
                                            Send a Gift Card
                                        </Button>
                                    </Link>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </UserLayout>
    );
}
