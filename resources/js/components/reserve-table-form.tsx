import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar, Clock, Users } from 'lucide-react';

interface ReserveTableFormProps {
    onSuccess?: () => void;
}

export function ReserveTableForm({ onSuccess }: ReserveTableFormProps) {
    const { data, setData, post, processing, errors } = useForm({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        reservation_date: '',
        reservation_time: '',
        number_of_guests: '',
        special_notes: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/table-reservations', {
            onSuccess: () => {
                if (onSuccess) {
                    onSuccess();
                }
            },
        });
    };

    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0];

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Guests */}
                <div className="space-y-2">
                    <Label htmlFor="number_of_guests" className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Guests
                    </Label>
                    <select
                        id="number_of_guests"
                        value={data.number_of_guests}
                        onChange={(e) => setData('number_of_guests', e.target.value)}
                        className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6D182F]"
                        required
                    >
                        <option value="">Please select</option>
                        {[...Array(20)].map((_, i) => (
                            <option key={i + 1} value={i + 1}>
                                {i + 1} {i === 0 ? 'Guest' : 'Guests'}
                            </option>
                        ))}
                    </select>
                    {errors.number_of_guests && (
                        <p className="text-sm text-red-600">{errors.number_of_guests}</p>
                    )}
                </div>

                {/* Date */}
                <div className="space-y-2">
                    <Label htmlFor="reservation_date" className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Date
                    </Label>
                    <Input
                        id="reservation_date"
                        type="date"
                        value={data.reservation_date}
                        onChange={(e) => setData('reservation_date', e.target.value)}
                        min={today}
                        className="w-full"
                        required
                    />
                    {errors.reservation_date && (
                        <p className="text-sm text-red-600">{errors.reservation_date}</p>
                    )}
                </div>

                {/* Time */}
                <div className="space-y-2">
                    <Label htmlFor="reservation_time" className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Time
                    </Label>
                    <Input
                        id="reservation_time"
                        type="time"
                        value={data.reservation_time}
                        onChange={(e) => setData('reservation_time', e.target.value)}
                        className="w-full"
                        required
                    />
                    {errors.reservation_time && (
                        <p className="text-sm text-red-600">{errors.reservation_time}</p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* First Name */}
                <div className="space-y-2">
                    <Label htmlFor="first_name">Name (First)</Label>
                    <Input
                        id="first_name"
                        type="text"
                        value={data.first_name}
                        onChange={(e) => setData('first_name', e.target.value)}
                        placeholder="Enter first name"
                        className="w-full"
                        required
                    />
                    {errors.first_name && (
                        <p className="text-sm text-red-600">{errors.first_name}</p>
                    )}
                </div>

                {/* Last Name */}
                <div className="space-y-2">
                    <Label htmlFor="last_name">Name (Second)</Label>
                    <Input
                        id="last_name"
                        type="text"
                        value={data.last_name}
                        onChange={(e) => setData('last_name', e.target.value)}
                        placeholder="Enter second name"
                        className="w-full"
                        required
                    />
                    {errors.last_name && (
                        <p className="text-sm text-red-600">{errors.last_name}</p>
                    )}
                </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                    id="email"
                    type="email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full"
                    required
                />
                {errors.email && (
                    <p className="text-sm text-red-600">{errors.email}</p>
                )}
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                    id="phone"
                    type="tel"
                    value={data.phone}
                    onChange={(e) => setData('phone', e.target.value)}
                    placeholder="Enter your contact number"
                    className="w-full"
                    required
                />
                {errors.phone && (
                    <p className="text-sm text-red-600">{errors.phone}</p>
                )}
            </div>

            {/* Special Notes */}
            <div className="space-y-2">
                <Label htmlFor="special_notes">Special Notes</Label>
                <Textarea
                    id="special_notes"
                    value={data.special_notes}
                    onChange={(e) => setData('special_notes', e.target.value)}
                    placeholder="Enter your special notes"
                    rows={4}
                    className="w-full"
                />
                {errors.special_notes && (
                    <p className="text-sm text-red-600">{errors.special_notes}</p>
                )}
            </div>

            {/* Submit Button */}
            <Button
                type="submit"
                disabled={processing}
                className="w-full bg-[#6D182F] hover:bg-[#5a1426] text-white py-6 text-lg font-semibold"
            >
                {processing ? 'Processing...' : 'Book a Table Now!'}
            </Button>
        </form>
    );
}

