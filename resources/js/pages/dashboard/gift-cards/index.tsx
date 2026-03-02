import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Gift, Search, Eye, CreditCard } from 'lucide-react';
import { useState } from 'react';
import { useDebounceCallback } from 'usehooks-ts';

interface GiftCardItem {
    id: string;
    code: string;
    original_amount: number;
    balance: number;
    formatted_original_amount: string;
    formatted_balance: string;
    status: string;
    is_gift: boolean;
    purchaser: { id: number; name: string; email: string } | null;
    recipient: { id: number; name: string; email: string } | null;
    recipient_email: string | null;
    claimed_at: string | null;
    expires_at: string | null;
    created_at: string;
}

interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: Array<{ url: string | null; label: string; active: boolean }>;
}

interface Props {
    giftCards: PaginatedData<GiftCardItem>;
    filters: {
        search: string;
        status: string;
        usage: string;
        sort: string;
        dir: string;
    };
    statuses: Record<string, string>;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/management/dashboard' },
    { title: 'Gift Cards', href: '/management/gift-cards' },
];

const statusColors: Record<string, string> = {
    pending: 'secondary',
    active: 'warning',
    claimed: 'default',
    partially_used: 'default',
    fully_used: 'secondary',
    expired: 'destructive',
    cancelled: 'destructive',
};

export default function GiftCardsIndex({ giftCards, filters, statuses }: Props) {
    const [search, setSearch] = useState(filters.search || '');

    const debouncedSearch = useDebounceCallback((value: string) => {
        router.get(
            '/management/gift-cards',
            {
                search: value || undefined,
                status: filters.status || undefined,
                usage: filters.usage || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true }
        );
    }, 300);

    const handleSearchChange = (value: string) => {
        setSearch(value);
        debouncedSearch(value);
    };

    const handleStatusFilter = (value: string) => {
        router.get(
            '/management/gift-cards',
            {
                search: filters.search || undefined,
                status: value === 'all' ? undefined : value,
                usage: filters.usage || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true }
        );
    };

    const handleUsageFilter = (value: string) => {
        router.get(
            '/management/gift-cards',
            {
                search: filters.search || undefined,
                status: filters.status || undefined,
                usage: value === 'all' ? undefined : value,
            },
            { preserveState: true, preserveScroll: true, replace: true }
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gift Cards" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Issued Gift Cards</h1>
                        <p className="text-muted-foreground">
                            View and manage all issued gift cards
                        </p>
                    </div>
                    <Link href="/management/gift-cards/products">
                        <Button variant="outline">
                            <CreditCard className="h-4 w-4 mr-2" />
                            Manage Products
                        </Button>
                    </Link>
                </div>

                {/* Filters */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search by code, email..."
                                    value={search}
                                    onChange={(e) => handleSearchChange(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                            <Select
                                value={filters.status || 'all'}
                                onValueChange={handleStatusFilter}
                            >
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    {Object.entries(statuses).map(([key, label]) => (
                                        <SelectItem key={key} value={key}>
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select
                                value={filters.usage || 'all'}
                                onValueChange={handleUsageFilter}
                            >
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Usage" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Usage</SelectItem>
                                    <SelectItem value="unused">Unused</SelectItem>
                                    <SelectItem value="partial">Partially Used</SelectItem>
                                    <SelectItem value="used">Fully Used</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                {/* Table */}
                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Code</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Balance</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Purchaser</TableHead>
                                    <TableHead>Recipient</TableHead>
                                    <TableHead>Created</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {giftCards.data.length > 0 ? (
                                    giftCards.data.map((giftCard) => (
                                        <TableRow key={giftCard.id}>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 bg-gradient-to-br from-[#6D182F] to-[#A42062] rounded flex items-center justify-center">
                                                        <Gift className="h-4 w-4 text-white" />
                                                    </div>
                                                    <span className="font-mono text-sm">{giftCard.code}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-medium">
                                                {giftCard.formatted_original_amount}
                                            </TableCell>
                                            <TableCell className={giftCard.balance > 0 ? 'text-green-600 font-medium' : 'text-muted-foreground'}>
                                                {giftCard.formatted_balance}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={statusColors[giftCard.status] as 'default' | 'secondary' | 'destructive' | 'outline'}>
                                                    {statuses[giftCard.status] || giftCard.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {giftCard.purchaser ? (
                                                    <div>
                                                        <div className="text-sm font-medium">{giftCard.purchaser.name}</div>
                                                        <div className="text-xs text-muted-foreground">{giftCard.purchaser.email}</div>
                                                    </div>
                                                ) : (
                                                    <span className="text-muted-foreground">-</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {giftCard.recipient ? (
                                                    <div>
                                                        <div className="text-sm font-medium">{giftCard.recipient.name}</div>
                                                        <div className="text-xs text-muted-foreground">{giftCard.recipient.email}</div>
                                                    </div>
                                                ) : giftCard.recipient_email ? (
                                                    <div>
                                                        <div className="text-xs text-muted-foreground">{giftCard.recipient_email}</div>
                                                        <Badge variant="outline" className="text-xs mt-1">Unclaimed</Badge>
                                                    </div>
                                                ) : (
                                                    <span className="text-muted-foreground">Self</span>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-sm text-muted-foreground">
                                                {new Date(giftCard.created_at).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Link href={`/management/gift-cards/${giftCard.id}`}>
                                                    <Button variant="ghost" size="icon">
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-center py-8">
                                            <Gift className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                                            <p className="text-muted-foreground">No gift cards found</p>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Pagination */}
                {giftCards.last_page > 1 && (
                    <Pagination
                        links={giftCards.links}
                        from={giftCards.from}
                        to={giftCards.to}
                        total={giftCards.total}
                        perPage={giftCards.per_page}
                        currentPath="/management/gift-cards"
                    />
                )}
            </div>
        </AppLayout>
    );
}
