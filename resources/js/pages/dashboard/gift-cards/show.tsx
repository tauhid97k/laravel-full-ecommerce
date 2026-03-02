import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Gift, Clock, CreditCard, ShoppingBag, AlertTriangle, Calendar, Mail, Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface Transaction {
    id: string;
    type: string;
    type_display: string;
    amount: number;
    formatted_amount: string;
    balance_after: number;
    formatted_balance_after: string;
    order_id: number | null;
    order_number: string | null;
    note: string | null;
    created_at: string;
}

interface GiftCardDetails {
    id: string;
    code: string;
    name: string;
    description: string | null;
    original_amount: number;
    balance: number;
    used_amount: number;
    formatted_original_amount: string;
    formatted_balance: string;
    formatted_used_amount: string;
    currency: string;
    status: string;
    is_gift: boolean;
    gift_message: string | null;
    purchaser: { id: number; name: string; email: string } | null;
    recipient: { id: number; name: string; email: string } | null;
    recipient_email: string | null;
    claim_token: string | null;
    claimed_at: string | null;
    expires_at: string | null;
    activated_at: string | null;
    created_at: string;
    transactions: Transaction[];
}

interface Props {
    giftCard: GiftCardDetails;
}

const statusColors: Record<string, string> = {
    pending: 'secondary',
    active: 'warning',
    claimed: 'default',
    partially_used: 'default',
    fully_used: 'secondary',
    expired: 'destructive',
    cancelled: 'destructive',
};

function getTransactionIcon(type: string) {
    switch (type) {
        case 'issue':
            return <Gift className="h-4 w-4 text-green-600" />;
        case 'redeem':
            return <ShoppingBag className="h-4 w-4 text-red-600" />;
        case 'refund_redeem':
            return <CreditCard className="h-4 w-4 text-blue-600" />;
        case 'admin_adjust':
            return <AlertTriangle className="h-4 w-4 text-orange-600" />;
        default:
            return <Clock className="h-4 w-4 text-gray-600" />;
    }
}

export default function GiftCardShow({ giftCard }: Props) {
    const [showAdjustDialog, setShowAdjustDialog] = useState(false);
    const [showExtendDialog, setShowExtendDialog] = useState(false);
    const [showCancelDialog, setShowCancelDialog] = useState(false);
    const [adjustAmount, setAdjustAmount] = useState('');
    const [adjustNote, setAdjustNote] = useState('');
    const [expiryDate, setExpiryDate] = useState('');
    const [cancelReason, setCancelReason] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/management/dashboard' },
        { title: 'Gift Cards', href: '/management/gift-cards' },
        { title: giftCard.code, href: `/management/gift-cards/${giftCard.id}` },
    ];

    const usagePercentage = ((giftCard.original_amount - giftCard.balance) / giftCard.original_amount) * 100;

    const handleAdjust = () => {
        if (!adjustAmount) {
            toast.error('Please enter an amount');
            return;
        }

        setIsProcessing(true);
        router.post(`/management/gift-cards/${giftCard.id}/adjust`, {
            amount: adjustAmount,
            note: adjustNote,
        }, {
            onSuccess: () => {
                toast.success('Balance adjusted successfully');
                setShowAdjustDialog(false);
                setAdjustAmount('');
                setAdjustNote('');
            },
            onError: () => {
                toast.error('Failed to adjust balance');
            },
            onFinish: () => {
                setIsProcessing(false);
            },
        });
    };

    const handleExtend = () => {
        if (!expiryDate) {
            toast.error('Please select a date');
            return;
        }

        setIsProcessing(true);
        router.post(`/management/gift-cards/${giftCard.id}/extend-expiry`, {
            expires_at: expiryDate,
        }, {
            onSuccess: () => {
                toast.success('Expiry extended successfully');
                setShowExtendDialog(false);
                setExpiryDate('');
            },
            onError: () => {
                toast.error('Failed to extend expiry');
            },
            onFinish: () => {
                setIsProcessing(false);
            },
        });
    };

    const handleCancel = () => {
        setIsProcessing(true);
        router.post(`/management/gift-cards/${giftCard.id}/cancel`, {
            reason: cancelReason,
        }, {
            onSuccess: () => {
                toast.success('Gift card cancelled successfully');
                setShowCancelDialog(false);
                setCancelReason('');
            },
            onError: () => {
                toast.error('Failed to cancel gift card');
            },
            onFinish: () => {
                setIsProcessing(false);
            },
        });
    };

    const handleResendClaim = () => {
        router.post(`/management/gift-cards/${giftCard.id}/resend-claim`, {}, {
            onSuccess: () => {
                toast.success('Claim email resent successfully');
            },
            onError: () => {
                toast.error('Failed to resend claim email');
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Gift Card ${giftCard.code}`} />

            <div className="space-y-6">
                {/* Back Button */}
                <Link
                    href="/management/gift-cards"
                    className="inline-flex items-center text-muted-foreground hover:text-foreground"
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
                        <Badge variant={statusColors[giftCard.status] as 'default' | 'secondary' | 'destructive' | 'outline'}>
                            {giftCard.status.replace('_', ' ')}
                        </Badge>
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

                {/* Admin Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Admin Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-3">
                        <Button
                            variant="outline"
                            onClick={() => setShowAdjustDialog(true)}
                            disabled={giftCard.status === 'cancelled' || giftCard.status === 'expired'}
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Adjust Balance
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => setShowExtendDialog(true)}
                            disabled={giftCard.status === 'cancelled'}
                        >
                            <Calendar className="h-4 w-4 mr-2" />
                            Extend Expiry
                        </Button>
                        {giftCard.status === 'active' && giftCard.claim_token && (
                            <Button variant="outline" onClick={handleResendClaim}>
                                <Mail className="h-4 w-4 mr-2" />
                                Resend Claim Email
                            </Button>
                        )}
                        <Button
                            variant="destructive"
                            onClick={() => setShowCancelDialog(true)}
                            disabled={giftCard.status === 'cancelled'}
                        >
                            <AlertTriangle className="h-4 w-4 mr-2" />
                            Cancel Card
                        </Button>
                    </CardContent>
                </Card>

                {/* Details */}
                <div className="grid md:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Purchaser Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {giftCard.purchaser ? (
                                <>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Name</span>
                                        <span className="font-medium">{giftCard.purchaser.name}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Email</span>
                                        <span>{giftCard.purchaser.email}</span>
                                    </div>
                                </>
                            ) : (
                                <p className="text-muted-foreground">No purchaser information</p>
                            )}
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Purchased</span>
                                <span>{new Date(giftCard.created_at).toLocaleString()}</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Recipient Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {giftCard.recipient ? (
                                <>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Name</span>
                                        <span className="font-medium">{giftCard.recipient.name}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Email</span>
                                        <span>{giftCard.recipient.email}</span>
                                    </div>
                                </>
                            ) : giftCard.recipient_email ? (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Email</span>
                                    <span>{giftCard.recipient_email}</span>
                                </div>
                            ) : (
                                <p className="text-muted-foreground">Self-purchase (no recipient)</p>
                            )}
                            {giftCard.claimed_at && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Claimed</span>
                                    <span>{new Date(giftCard.claimed_at).toLocaleString()}</span>
                                </div>
                            )}
                            {giftCard.expires_at && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Expires</span>
                                    <span>{new Date(giftCard.expires_at).toLocaleString()}</span>
                                </div>
                            )}
                            {giftCard.gift_message && (
                                <div className="pt-3 border-t">
                                    <div className="text-muted-foreground text-sm mb-1">Gift Message</div>
                                    <p className="italic">"{giftCard.gift_message}"</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Transaction History */}
                <Card>
                    <CardHeader>
                        <CardTitle>Transaction History</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Balance After</TableHead>
                                    <TableHead>Order</TableHead>
                                    <TableHead>Note</TableHead>
                                    <TableHead>Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {giftCard.transactions.length > 0 ? (
                                    giftCard.transactions.map((transaction) => (
                                        <TableRow key={transaction.id}>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    {getTransactionIcon(transaction.type)}
                                                    <span>{transaction.type_display}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className={transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'}>
                                                {transaction.formatted_amount}
                                            </TableCell>
                                            <TableCell>{transaction.formatted_balance_after}</TableCell>
                                            <TableCell>
                                                {transaction.order_number ? (
                                                    <Link
                                                        href={`/management/orders/${transaction.order_id}`}
                                                        className="text-primary hover:underline"
                                                    >
                                                        #{transaction.order_number}
                                                    </Link>
                                                ) : (
                                                    '-'
                                                )}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground max-w-[200px] truncate">
                                                {transaction.note || '-'}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {new Date(transaction.created_at).toLocaleString()}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            No transactions yet
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

            {/* Adjust Balance Dialog */}
            <Dialog open={showAdjustDialog} onOpenChange={setShowAdjustDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Adjust Balance</DialogTitle>
                        <DialogDescription>
                            Enter a positive amount to add or negative amount to subtract from the balance.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="amount">Amount (KShs)</Label>
                            <Input
                                id="amount"
                                type="number"
                                step="0.01"
                                value={adjustAmount}
                                onChange={(e) => setAdjustAmount(e.target.value)}
                                placeholder="e.g., 100 or -50"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="note">Note (optional)</Label>
                            <Textarea
                                id="note"
                                value={adjustNote}
                                onChange={(e) => setAdjustNote(e.target.value)}
                                placeholder="Reason for adjustment..."
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAdjustDialog(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleAdjust} disabled={isProcessing}>
                            {isProcessing ? 'Processing...' : 'Adjust Balance'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Extend Expiry Dialog */}
            <Dialog open={showExtendDialog} onOpenChange={setShowExtendDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Extend Expiry</DialogTitle>
                        <DialogDescription>
                            Set a new expiry date for this gift card.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="expiry">New Expiry Date</Label>
                            <Input
                                id="expiry"
                                type="date"
                                value={expiryDate}
                                onChange={(e) => setExpiryDate(e.target.value)}
                                min={new Date().toISOString().split('T')[0]}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowExtendDialog(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleExtend} disabled={isProcessing}>
                            {isProcessing ? 'Processing...' : 'Extend Expiry'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Cancel Dialog */}
            <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Cancel Gift Card</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to cancel this gift card? The remaining balance of {giftCard.formatted_balance} will be voided. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="py-4">
                        <Label htmlFor="reason">Reason (optional)</Label>
                        <Textarea
                            id="reason"
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            placeholder="Reason for cancellation..."
                            className="mt-2"
                        />
                    </div>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Keep Active</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleCancel}
                            disabled={isProcessing}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {isProcessing ? 'Cancelling...' : 'Cancel Gift Card'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
