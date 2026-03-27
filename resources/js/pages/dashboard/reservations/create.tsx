import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface Table {
    id: number;
    name: string;
    location?: string;
    min_capacity: number;
    max_capacity: number;
}

interface GuestOption {
    value: number;
    label: string;
}

interface OccasionOption {
    value: string;
    label: string;
}

interface TimeSlot {
    start_time: string;
    end_time: string;
    available_tables: number;
    display: string;
}

interface Props {
    tables: Table[];
    guestOptions: GuestOption[];
    occasionOptions: OccasionOption[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/management' },
    { title: 'Reservations', href: '/management/reservations' },
    { title: 'Create', href: '#' },
];

export default function CreateReservation({
    tables,
    guestOptions,
    occasionOptions,
}: Props) {
    const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
    const [loadingSlots, setLoadingSlots] = useState(false);

    const today = new Date().toISOString().split('T')[0];

    const form = useForm({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        reservation_date: today,
        slot_start_time: '',
        slot_end_time: '',
        number_of_guests: '2',
        occasion: '',
        special_notes: '',
        source: 'phone',
        table_id: '',
        status: 'pending',
    });

    const { data, setData } = form;

    // Fetch available slots when date or guests change
    const fetchSlots = useCallback(async () => {
        if (!data.reservation_date || !data.number_of_guests) {
            setAvailableSlots([]);
            return;
        }

        setLoadingSlots(true);
        setData('slot_start_time', '');
        setData('slot_end_time', '');

        try {
            const response = await fetch(
                `/api/reservations/available-slots?date=${data.reservation_date}&guests=${data.number_of_guests}`,
            );
            const result = await response.json();
            setAvailableSlots(result.slots || []);
        } catch (error) {
            console.error('Failed to fetch slots:', error);
            setAvailableSlots([]);
        } finally {
            setLoadingSlots(false);
        }
    }, [data.reservation_date, data.number_of_guests, setData]);

    useEffect(() => {
        fetchSlots();
    }, [fetchSlots]);

    const handleSlotSelect = (slot: TimeSlot) => {
        setData({
            ...data,
            slot_start_time: slot.start_time,
            slot_end_time: slot.end_time,
        });
    };

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/management/reservations', {
            onSuccess: () => {
                toast.success('Reservation created successfully');
            },
            onError: (errors) => {
                console.error('Form errors:', errors);
                toast.error(
                    'Failed to create reservation. Please check the form.',
                );
            },
        });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed':
                return 'bg-green-100 text-green-800';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Reservation" />

            <div className="flex flex-col gap-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold">
                        Create New Reservation
                    </h1>
                    <Button variant="outline" asChild>
                        <Link href="/management/reservations">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Go Back
                        </Link>
                    </Button>
                </div>

                <form onSubmit={onSubmit}>
                    <FieldSet disabled={form.processing}>
                        <div className="flex flex-col gap-6">
                            {/* Guest Information */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Guest Information</CardTitle>
                                    <CardDescription>
                                        Enter the guest details for this
                                        reservation
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                        <FieldGroup>
                                            <FieldLabel htmlFor="first_name">
                                                First Name *
                                            </FieldLabel>
                                            <Input
                                                id="first_name"
                                                value={data.first_name}
                                                onChange={(e) =>
                                                    setData(
                                                        'first_name',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="John"
                                                required
                                            />
                                            <FieldError>
                                                {form.errors.first_name}
                                            </FieldError>
                                        </FieldGroup>

                                        <FieldGroup>
                                            <FieldLabel htmlFor="last_name">
                                                Last Name *
                                            </FieldLabel>
                                            <Input
                                                id="last_name"
                                                value={data.last_name}
                                                onChange={(e) =>
                                                    setData(
                                                        'last_name',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Doe"
                                                required
                                            />
                                            <FieldError>
                                                {form.errors.last_name}
                                            </FieldError>
                                        </FieldGroup>
                                    </div>

                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                        <FieldGroup>
                                            <FieldLabel htmlFor="email">
                                                Email *
                                            </FieldLabel>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) =>
                                                    setData(
                                                        'email',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="john@example.com"
                                                required
                                            />
                                            <FieldError>
                                                {form.errors.email}
                                            </FieldError>
                                        </FieldGroup>

                                        <FieldGroup>
                                            <FieldLabel htmlFor="phone">
                                                Phone *
                                            </FieldLabel>
                                            <Input
                                                id="phone"
                                                value={data.phone}
                                                onChange={(e) =>
                                                    setData(
                                                        'phone',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="+254 712 345 678"
                                                required
                                            />
                                            <FieldError>
                                                {form.errors.phone}
                                            </FieldError>
                                        </FieldGroup>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Reservation Details */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Reservation Details</CardTitle>
                                    <CardDescription>
                                        Set the date, time, and party size
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                        <FieldGroup>
                                            <FieldLabel htmlFor="reservation_date">
                                                Date *
                                            </FieldLabel>
                                            <Input
                                                id="reservation_date"
                                                type="date"
                                                value={data.reservation_date}
                                                onChange={(e) =>
                                                    setData(
                                                        'reservation_date',
                                                        e.target.value,
                                                    )
                                                }
                                                min={today}
                                                required
                                            />
                                            <FieldError>
                                                {form.errors.reservation_date}
                                            </FieldError>
                                        </FieldGroup>

                                        <FieldGroup>
                                            <FieldLabel htmlFor="number_of_guests">
                                                Number of Guests *
                                            </FieldLabel>
                                            <Select
                                                value={data.number_of_guests}
                                                onValueChange={(value) =>
                                                    setData(
                                                        'number_of_guests',
                                                        value,
                                                    )
                                                }
                                            >
                                                <SelectTrigger id="number_of_guests">
                                                    <SelectValue placeholder="Select guests" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {guestOptions.map(
                                                        (option) => (
                                                            <SelectItem
                                                                key={
                                                                    option.value
                                                                }
                                                                value={String(
                                                                    option.value,
                                                                )}
                                                            >
                                                                {option.label}
                                                            </SelectItem>
                                                        ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                            <FieldError>
                                                {form.errors.number_of_guests}
                                            </FieldError>
                                        </FieldGroup>
                                    </div>

                                    <FieldGroup>
                                        <FieldLabel>Time Slot *</FieldLabel>
                                        {loadingSlots ? (
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                Loading available slots...
                                            </div>
                                        ) : availableSlots.length === 0 ? (
                                            <p className="text-sm text-muted-foreground">
                                                No available slots for selected
                                                date and party size.
                                            </p>
                                        ) : (
                                            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                                                {availableSlots.map((slot) => (
                                                    <button
                                                        key={slot.start_time}
                                                        type="button"
                                                        onClick={() =>
                                                            handleSlotSelect(
                                                                slot,
                                                            )
                                                        }
                                                        className={`rounded border p-2 text-sm transition-colors ${
                                                            data.slot_start_time ===
                                                            slot.start_time
                                                                ? 'border-[#6D182F] bg-[#6D182F] text-white'
                                                                : 'border-gray-200 bg-white hover:bg-gray-50'
                                                        }`}
                                                    >
                                                        {slot.display}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                        <FieldError>
                                            {form.errors.slot_start_time}
                                        </FieldError>
                                    </FieldGroup>

                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                        <FieldGroup>
                                            <FieldLabel htmlFor="occasion">
                                                Occasion
                                            </FieldLabel>
                                            <Select
                                                value={data.occasion}
                                                onValueChange={(value) =>
                                                    setData('occasion', value)
                                                }
                                            >
                                                <SelectTrigger id="occasion">
                                                    <SelectValue placeholder="Select occasion (optional)" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="">
                                                        None
                                                    </SelectItem>
                                                    {occasionOptions.map(
                                                        (option) => (
                                                            <SelectItem
                                                                key={
                                                                    option.value
                                                                }
                                                                value={
                                                                    option.value
                                                                }
                                                            >
                                                                {option.label}
                                                            </SelectItem>
                                                        ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                            <FieldError>
                                                {form.errors.occasion}
                                            </FieldError>
                                        </FieldGroup>

                                        <FieldGroup>
                                            <FieldLabel htmlFor="source">
                                                Source *
                                            </FieldLabel>
                                            <Select
                                                value={data.source}
                                                onValueChange={(value) =>
                                                    setData(
                                                        'source',
                                                        value as
                                                            | 'phone'
                                                            | 'walk-in',
                                                    )
                                                }
                                            >
                                                <SelectTrigger id="source">
                                                    <SelectValue placeholder="Select source" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="phone">
                                                        Phone
                                                    </SelectItem>
                                                    <SelectItem value="walk-in">
                                                        Walk-in
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FieldError>
                                                {form.errors.source}
                                            </FieldError>
                                        </FieldGroup>
                                    </div>

                                    <FieldGroup>
                                        <FieldLabel htmlFor="special_notes">
                                            Special Requests
                                        </FieldLabel>
                                        <Textarea
                                            id="special_notes"
                                            value={data.special_notes}
                                            onChange={(e) =>
                                                setData(
                                                    'special_notes',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Any special requests or notes..."
                                            rows={3}
                                        />
                                        <FieldError>
                                            {form.errors.special_notes}
                                        </FieldError>
                                    </FieldGroup>
                                </CardContent>
                            </Card>

                            {/* Table Assignment */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Table Assignment</CardTitle>
                                    <CardDescription>
                                        Optionally assign a table now or
                                        auto-assign later
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <FieldGroup>
                                        <FieldLabel htmlFor="table_id">
                                            Table (Optional)
                                        </FieldLabel>
                                        <Select
                                            value={data.table_id}
                                            onValueChange={(value) =>
                                                setData('table_id', value)
                                            }
                                        >
                                            <SelectTrigger id="table_id">
                                                <SelectValue placeholder="Auto-assign table" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="">
                                                    Auto-assign
                                                </SelectItem>
                                                {tables.map((table) => (
                                                    <SelectItem
                                                        key={table.id}
                                                        value={String(table.id)}
                                                    >
                                                        {table.name} (Capacity:{' '}
                                                        {table.min_capacity}-
                                                        {table.max_capacity})
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FieldError>
                                            {form.errors.table_id}
                                        </FieldError>
                                    </FieldGroup>
                                </CardContent>
                            </Card>

                            {/* Status */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Initial Status</CardTitle>
                                    <CardDescription>
                                        Set the initial status for this
                                        reservation
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <FieldGroup>
                                        <FieldLabel htmlFor="status">
                                            Status *
                                        </FieldLabel>
                                        <Select
                                            value={data.status}
                                            onValueChange={(value) =>
                                                setData(
                                                    'status',
                                                    value as
                                                        | 'pending'
                                                        | 'confirmed',
                                                )
                                            }
                                        >
                                            <SelectTrigger id="status">
                                                <SelectValue placeholder="Select status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="pending">
                                                    <span
                                                        className={`mr-2 inline-block rounded px-2 py-0.5 text-xs font-medium ${getStatusColor('pending')}`}
                                                    >
                                                        Pending
                                                    </span>
                                                    - Requires confirmation
                                                </SelectItem>
                                                <SelectItem value="confirmed">
                                                    <span
                                                        className={`mr-2 inline-block rounded px-2 py-0.5 text-xs font-medium ${getStatusColor('confirmed')}`}
                                                    >
                                                        Confirmed
                                                    </span>
                                                    - Confirmed immediately
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FieldError>
                                            {form.errors.status}
                                        </FieldError>
                                    </FieldGroup>
                                </CardContent>
                            </Card>

                            {/* Actions */}
                            <div className="flex items-center justify-end gap-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    asChild
                                    disabled={form.processing}
                                >
                                    <Link href="/management/reservations">
                                        Cancel
                                    </Link>
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={
                                        form.processing || !data.slot_start_time
                                    }
                                    className="bg-[#6D182F] hover:bg-[#5a1426]"
                                >
                                    {form.processing ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Creating...
                                        </>
                                    ) : (
                                        'Create Reservation'
                                    )}
                                </Button>
                            </div>
                        </div>
                    </FieldSet>
                </form>
            </div>
        </AppLayout>
    );
}
