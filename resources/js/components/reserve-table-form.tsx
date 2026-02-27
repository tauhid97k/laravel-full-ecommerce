import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from '@inertiajs/react';
import {
    Calendar,
    CheckCircle,
    Clock,
    Gift,
    Loader2,
    Users,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface TimeSlot {
    start_time: string;
    end_time: string;
    available_tables: number;
    display: string;
}

interface GuestOption {
    value: number;
    label: string;
}

interface OccasionOption {
    value: string;
    label: string;
}

interface ReservationSettings {
    enabled: boolean;
    captcha_enabled: boolean;
    recaptcha_site_key: string;
    max_advance_days: number;
}

interface ReserveTableFormProps {
    onSuccess?: () => void;
    settings?: ReservationSettings;
    guestOptions?: GuestOption[];
    occasionOptions?: OccasionOption[];
}

declare global {
    interface Window {
        grecaptcha: {
            ready: (callback: () => void) => void;
            execute: (
                siteKey: string,
                options: { action: string },
            ) => Promise<string>;
        };
    }
}

export function ReserveTableForm({
    onSuccess,
    settings,
    guestOptions = [],
    occasionOptions = [],
}: ReserveTableFormProps) {
    const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
    const [captchaLoaded, setCaptchaLoaded] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const formRef = useRef<HTMLFormElement>(null);
    const successRef = useRef<HTMLDivElement>(null);

    // Get today's date for default value
    const today = new Date().toISOString().split('T')[0];

    const { data, setData, post, processing, errors, reset } = useForm({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        reservation_date: today,
        slot_start_time: '',
        slot_end_time: '',
        number_of_guests: '1',
        occasion: '',
        special_notes: '',
        captcha_token: '',
    });

    // Load reCAPTCHA script
    useEffect(() => {
        if (settings?.captcha_enabled && settings?.recaptcha_site_key) {
            const script = document.createElement('script');
            script.src = `https://www.google.com/recaptcha/api.js?render=${settings.recaptcha_site_key}`;
            script.async = true;
            script.onload = () => setCaptchaLoaded(true);
            document.body.appendChild(script);

            return () => {
                document.body.removeChild(script);
            };
        }
    }, [settings?.captcha_enabled, settings?.recaptcha_site_key]);

    // Fetch available slots when date or guests change
    const fetchSlots = useCallback(async () => {
        if (!data.reservation_date || !data.number_of_guests) {
            setAvailableSlots([]);
            return;
        }

        setLoadingSlots(true);
        setSelectedSlot(null);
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
    }, [data.reservation_date, data.number_of_guests]);

    useEffect(() => {
        fetchSlots();
    }, [fetchSlots]);

    const handleSlotSelect = (slot: TimeSlot) => {
        setSelectedSlot(slot);
        setData('slot_start_time', slot.start_time);
        setData('slot_end_time', slot.end_time);
    };

    const getCaptchaToken = async (): Promise<string> => {
        if (
            !settings?.captcha_enabled ||
            !settings?.recaptcha_site_key ||
            !captchaLoaded
        ) {
            return '';
        }

        try {
            return await window.grecaptcha.execute(
                settings.recaptcha_site_key,
                {
                    action: 'reservation',
                },
            );
        } catch (error) {
            console.error('reCAPTCHA error:', error);
            return '';
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Get CAPTCHA token if enabled
        const captchaToken = await getCaptchaToken();

        // Update captcha token in form data
        setData('captcha_token', captchaToken);

        // Use setTimeout to ensure state is updated before posting
        setTimeout(() => {
            post('/table-reservations', {
                preserveScroll: true,
                preserveState: true,
                onSuccess: (page) => {
                    // Get success message from flash data if available
                    const flash = page.props?.flash as
                        | { success?: string }
                        | undefined;
                    setSuccessMessage(
                        flash?.success ||
                            'Your reservation request has been submitted. You will receive a confirmation shortly.',
                    );
                    setSubmitSuccess(true);
                    reset();
                    setSelectedSlot(null);
                    setAvailableSlots([]);
                    // Scroll to success message after a brief delay
                    setTimeout(() => {
                        successRef.current?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'center',
                        });
                    }, 100);
                    if (onSuccess) {
                        onSuccess();
                    }
                },
                onError: () => {
                    // Scroll to form to show errors
                    formRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                    });
                },
            });
        }, 0);
    };

    // Get max date for date picker
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + (settings?.max_advance_days || 30));
    const maxDateStr = maxDate.toISOString().split('T')[0];

    // Check if reservations are disabled
    if (settings && !settings.enabled) {
        return (
            <div className="py-8 text-center">
                <Calendar className="mx-auto mb-4 h-12 w-12 text-gray-400" />
                <h3 className="mb-2 text-lg font-semibold text-gray-900">
                    Reservations Currently Unavailable
                </h3>
                <p className="text-gray-600">
                    We are not accepting online reservations at the moment.
                    Please call us directly to make a reservation.
                </p>
            </div>
        );
    }

    // Show success message
    if (submitSuccess) {
        return (
            <div ref={successRef} className="py-8 text-center">
                <CheckCircle className="mx-auto mb-4 h-16 w-16 text-green-500" />
                <h3 className="mb-2 text-2xl font-bold text-gray-900">
                    Reservation Submitted!
                </h3>
                <p className="mb-6 text-gray-600">
                    {successMessage ||
                        'Thank you for your reservation request. You will receive a confirmation email shortly.'}
                </p>
                <Button
                    onClick={() => setSubmitSuccess(false)}
                    className="bg-[#6D182F] hover:bg-[#5a1426]"
                >
                    Make Another Reservation
                </Button>
            </div>
        );
    }

    return (
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Select Guests and Date */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Guests */}
                <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Number of Guests
                        <span className="text-lg text-red-500">*</span>
                    </Label>
                    <Select
                        value={data.number_of_guests}
                        onValueChange={(value) =>
                            setData('number_of_guests', value)
                        }
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select number of guests" />
                        </SelectTrigger>
                        <SelectContent>
                            {guestOptions.length > 0
                                ? guestOptions.map((option) => (
                                      <SelectItem
                                          key={option.value}
                                          value={option.value.toString()}
                                      >
                                          {option.label}
                                      </SelectItem>
                                  ))
                                : [...Array(20)].map((_, i) => (
                                      <SelectItem
                                          key={i + 1}
                                          value={(i + 1).toString()}
                                      >
                                          {i + 1} {i === 0 ? 'Guest' : 'Guests'}
                                      </SelectItem>
                                  ))}
                        </SelectContent>
                    </Select>
                    {errors.number_of_guests && (
                        <p className="text-sm text-red-600">
                            {errors.number_of_guests}
                        </p>
                    )}
                </div>

                {/* Date */}
                <div className="space-y-2">
                    <Label
                        htmlFor="reservation_date"
                        className="flex items-center gap-2"
                    >
                        <Calendar className="h-4 w-4" />
                        Select Date
                        <span className="text-lg text-red-500">*</span>
                    </Label>
                    <Input
                        id="reservation_date"
                        type="date"
                        value={data.reservation_date}
                        onChange={(e) =>
                            setData('reservation_date', e.target.value)
                        }
                        min={today}
                        max={maxDateStr}
                        className="w-full"
                        required
                    />
                    {errors.reservation_date && (
                        <p className="text-sm text-red-600">
                            {errors.reservation_date}
                        </p>
                    )}
                </div>
            </div>

            {/* Step 2: Select Time Slot */}
            {data.reservation_date && data.number_of_guests && (
                <div className="space-y-3">
                    <Label className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Select Time Slot
                        <span className="text-lg text-red-500">*</span>
                    </Label>

                    {loadingSlots ? (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin text-[#6D182F]" />
                            <span className="ml-2 text-gray-600">
                                Loading available times...
                            </span>
                        </div>
                    ) : availableSlots.length > 0 ? (
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                            {availableSlots.map((slot) => (
                                <button
                                    key={slot.start_time}
                                    type="button"
                                    onClick={() => handleSlotSelect(slot)}
                                    className={`rounded-lg border p-3 text-sm font-medium transition-all ${
                                        selectedSlot?.start_time ===
                                        slot.start_time
                                            ? 'border-[#6D182F] bg-[#6D182F] text-white'
                                            : 'border-gray-300 hover:border-[#6D182F] hover:bg-[#6D182F]/5'
                                    }`}
                                >
                                    {slot.display}
                                    <div className="mt-1 text-xs opacity-75">
                                        {slot.available_tables} table
                                        {slot.available_tables !== 1 ? 's' : ''}{' '}
                                        available
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-lg bg-gray-50 py-8 text-center">
                            <Clock className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                            <p className="text-gray-600">
                                No available slots for this date. Please select
                                a different date.
                            </p>
                        </div>
                    )}

                    {(errors.slot_start_time || errors.slot_end_time) && (
                        <p className="text-sm text-red-600">
                            Please select a time slot
                        </p>
                    )}
                </div>
            )}

            {/* Step 3: Guest Details (only show after slot selected) */}
            {selectedSlot && (
                <>
                    {/* Occasion */}
                    {occasionOptions.length > 0 && (
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                <Gift className="h-4 w-4" />
                                Occasion (optional)
                            </Label>
                            <Select
                                value={data.occasion}
                                onValueChange={(value) =>
                                    setData('occasion', value)
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select an occasion (optional)" />
                                </SelectTrigger>
                                <SelectContent>
                                    {occasionOptions.map((option) => (
                                        <SelectItem
                                            key={option.value || 'none'}
                                            value={option.value || 'none'}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        {/* First Name */}
                        <div className="space-y-2">
                            <Label htmlFor="first_name">
                                First Name{' '}
                                <span className="text-lg text-red-500">*</span>
                            </Label>
                            <Input
                                id="first_name"
                                type="text"
                                value={data.first_name}
                                onChange={(e) =>
                                    setData('first_name', e.target.value)
                                }
                                placeholder="Enter your first name"
                                className="w-full"
                                required
                            />
                            {errors.first_name && (
                                <p className="text-sm text-red-600">
                                    {errors.first_name}
                                </p>
                            )}
                        </div>

                        {/* Last Name */}
                        <div className="space-y-2">
                            <Label htmlFor="last_name">
                                Last Name{' '}
                                <span className="text-lg text-red-500">*</span>
                            </Label>
                            <Input
                                id="last_name"
                                type="text"
                                value={data.last_name}
                                onChange={(e) =>
                                    setData('last_name', e.target.value)
                                }
                                placeholder="Enter your last name"
                                className="w-full"
                                required
                            />
                            {errors.last_name && (
                                <p className="text-sm text-red-600">
                                    {errors.last_name}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        {/* Email */}
                        <div className="space-y-2">
                            <Label htmlFor="email">
                                Email Address{' '}
                                <span className="text-lg text-red-500">*</span>
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) =>
                                    setData('email', e.target.value)
                                }
                                placeholder="Enter your email address"
                                className="w-full"
                                required
                            />
                            {errors.email && (
                                <p className="text-sm text-red-600">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        {/* Phone Number */}
                        <div className="space-y-2">
                            <Label htmlFor="phone">
                                Phone Number{' '}
                                <span className="text-lg text-red-500">*</span>
                            </Label>
                            <Input
                                id="phone"
                                type="tel"
                                value={data.phone}
                                onChange={(e) =>
                                    setData('phone', e.target.value)
                                }
                                placeholder="+254 or 07XXXXXXXX"
                                className="w-full"
                                required
                            />
                            <p className="text-xs text-gray-500">
                                Kenyan phone number format (e.g., +254712345678
                                or 0712345678)
                            </p>
                            {errors.phone && (
                                <p className="text-sm text-red-600">
                                    {errors.phone}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Special Notes */}
                    <div className="space-y-2">
                        <Label htmlFor="special_notes">
                            Special Requests (optional)
                        </Label>
                        <Textarea
                            id="special_notes"
                            value={data.special_notes}
                            onChange={(e) =>
                                setData('special_notes', e.target.value)
                            }
                            placeholder="Any dietary requirements, accessibility needs, or special requests..."
                            rows={3}
                            className="w-full"
                        />
                        {errors.special_notes && (
                            <p className="text-sm text-red-600">
                                {errors.special_notes}
                            </p>
                        )}
                    </div>

                    {/* Reservation Summary */}
                    <div className="rounded-lg border border-[#6D182F]/20 bg-[#6D182F]/5 p-4">
                        <h4 className="mb-2 font-semibold text-gray-900">
                            Reservation Summary
                        </h4>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="text-gray-600">Date:</div>
                            <div className="font-medium">
                                {new Date(
                                    data.reservation_date,
                                ).toLocaleDateString('en-US', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                })}
                            </div>
                            <div className="text-gray-600">Time:</div>
                            <div className="font-medium">
                                {selectedSlot.display}
                            </div>
                            <div className="text-gray-600">Guests:</div>
                            <div className="font-medium">
                                {data.number_of_guests}
                            </div>
                        </div>
                    </div>

                    {/* reCAPTCHA Notice */}
                    {settings?.captcha_enabled && (
                        <p className="text-center text-xs text-gray-500">
                            This site is protected by reCAPTCHA and the Google{' '}
                            <a
                                href="https://policies.google.com/privacy"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline"
                            >
                                Privacy Policy
                            </a>{' '}
                            and{' '}
                            <a
                                href="https://policies.google.com/terms"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline"
                            >
                                Terms of Service
                            </a>{' '}
                            apply.
                        </p>
                    )}

                    {/* Submit Button */}
                    <Button
                        type="submit"
                        disabled={processing}
                        className="w-full bg-[#6D182F] py-6 text-lg font-semibold text-white hover:bg-[#5a1426]"
                    >
                        {processing ? (
                            <>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                Processing...
                            </>
                        ) : (
                            'Confirm Reservation'
                        )}
                    </Button>
                </>
            )}
        </form>
    );
}
