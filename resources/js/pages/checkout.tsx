import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import PublicLayout from '@/layouts/public-layout';
import { type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ChevronLeft,
    CreditCard,
    Gift,
    Globe,
    Loader2,
    Package,
    Truck,
    X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

// Delivery option interface
interface DeliveryOption {
    name: string;
    description: string;
    icon: string;
    fee: number;
    free: boolean;
    available: boolean;
    message: string;
    free_threshold?: number;
    free_threshold_formatted?: string;
    bottle_limit?: number;
}

interface CartItem {
    id: number | string;
    product_id?: number;
    gift_card_product_id?: number;
    quantity: number;
    formatted_unit_price: string;
    formatted_total: string;
    type?: 'product' | 'gift_card';
    name?: string;
    is_gift?: boolean;
    recipient_email?: string | null;
    featured_image_url?: string | null;
    product: {
        id: number;
        name: string;
        slug: string;
        featured_image_url: string | null;
    } | null;
}

interface PaymentMethod {
    id: number;
    name: string;
    slug: string;
    type: string;
    description: string | null;
    icon: string | null;
}

interface DiscountInfo {
    order_number: number;
    percentage: string;
    title: string | null;
    amount: number;
    amount_in_ksh: number;
    formatted_amount: string;
}

interface AvailableGiftCard {
    id: string;
    code: string;
    balance: number;
    formatted_balance: string;
    expires_at: string | null;
}

interface FlashData {
    success?: string;
    error?: string;
}

interface CheckoutPageProps extends SharedData {
    cart: {
        items: CartItem[];
        gift_card_items?: CartItem[];
        formatted_subtotal: string;
        shipping_label: string;
        formatted_total: string;
        discount?: DiscountInfo | null;
    };
    paymentMethods: PaymentMethod[];
    user: {
        name: string;
        email: string;
    } | null;
    isGuest: boolean;
    flash?: FlashData;
}

interface CheckoutFormData {
    email: string;
    phone: string;
    first_name: string;
    last_name: string;
    order_notes: string;
    house_number: string;
    apartment: string;
    country: string;
    city: string;
    state: string;
    postcode: string;
    create_account: boolean;
    payment_method: string;
    shipping_method: string;
}

export default function Checkout({
    cart,
    user,
    isGuest,
    selectedGiftCard: initialSelectedGiftCard,
}: {
    cart: CheckoutPageProps['cart'];
    user: CheckoutPageProps['user'];
    isGuest: CheckoutPageProps['isGuest'];
    selectedGiftCard?: AvailableGiftCard | null;
}) {
    const { flash } = usePage<CheckoutPageProps>().props;

    useEffect(() => {
        if (flash?.error) toast.error(flash.error);
        if (flash?.success) toast.success(flash.success);
    }, [flash?.error, flash?.success]);

    // Separate state for checkbox to prevent form reset
    const [ageConfirmed, setAgeConfirmed] = useState(false);

    const { data, setData, post, processing, errors, transform } =
        useForm<CheckoutFormData>({
            email: user?.email ?? '',
            phone: '',
            first_name: user?.name?.split(' ')[0] ?? '',
            last_name: user?.name?.split(' ').slice(1).join(' ') ?? '',
            order_notes: '',
            house_number: '',
            apartment: '',
            country: 'Kenya',
            city: '',
            state: '',
            postcode: '',
            create_account: isGuest ?? false,
            payment_method: 'mpesa',
            shipping_method: 'store_pickup',
        });

    const [isProcessingPayment, setIsProcessingPayment] = useState(false);

    // Delivery options state
    const [deliveryOptions, setDeliveryOptions] = useState<
        Record<string, DeliveryOption>
    >({});
    const [isLoadingDeliveryOptions, setIsLoadingDeliveryOptions] =
        useState(true);

    // Shipping calculation state
    const [shippingCharge, setShippingCharge] = useState('KShs 0.00');
    const [shippingChargeInCents, setShippingChargeInCents] = useState(0);
    const [isCalculatingShipping, setIsCalculatingShipping] = useState(false);
    const [isFlatRateEligible, setIsFlatRateEligible] = useState(false);

    // Gift card payment state
    const [availableGiftCards, setAvailableGiftCards] = useState<
        AvailableGiftCard[]
    >([]);
    const [selectedGiftCard, setSelectedGiftCard] =
        useState<AvailableGiftCard | null>(initialSelectedGiftCard || null);
    const [isLoadingGiftCards, setIsLoadingGiftCards] = useState(false);
    const [isApplyingGiftCard, setIsApplyingGiftCard] = useState(false);

    // Calculate subtotal in cents for API (including gift cards)
    const subtotalInCents = useMemo(() => {
        const itemsSubtotal = cart.items.reduce((sum, item) => {
            const unitPriceInKsh =
                parseFloat(item.formatted_unit_price.replace(/[^\d.]/g, '')) ||
                0;
            return sum + Math.round(unitPriceInKsh * 100) * item.quantity;
        }, 0);
        const giftCardSubtotal = (cart.gift_card_items || []).reduce(
            (sum, item) => {
                const unitPriceInKsh =
                    parseFloat(
                        item.formatted_unit_price.replace(/[^\d.]/g, ''),
                    ) || 0;
                return sum + Math.round(unitPriceInKsh * 100) * item.quantity;
            },
            0,
        );
        return itemsSubtotal + giftCardSubtotal;
    }, [cart.items, cart.gift_card_items]);

    // Calculate total item count (including gift cards)
    const totalItemCount = useMemo(() => {
        const itemsCount = cart.items.reduce(
            (sum, item) => sum + item.quantity,
            0,
        );
        const giftCardCount = (cart.gift_card_items || []).reduce(
            (sum, item) => sum + item.quantity,
            0,
        );
        return itemsCount + giftCardCount;
    }, [cart.items, cart.gift_card_items]);

    // Fetch delivery options from API
    useEffect(() => {
        const fetchDeliveryOptions = async () => {
            try {
                setIsLoadingDeliveryOptions(true);
                const response = await fetch(
                    `/api/delivery-options?order_total=${subtotalInCents}&item_count=${totalItemCount}`,
                );
                const data = await response.json();
                setDeliveryOptions(data);
            } catch (error) {
                console.error('Error fetching delivery options:', error);
            } finally {
                setIsLoadingDeliveryOptions(false);
            }
        };

        fetchDeliveryOptions();
    }, [subtotalInCents, totalItemCount]);

    // Fetch user's available gift cards
    useEffect(() => {
        const fetchGiftCards = async () => {
            if (!user) return;

            setIsLoadingGiftCards(true);
            try {
                const response = await fetch('/api/gifting/available');
                const data = await response.json();
                setAvailableGiftCards(data || []);
            } catch (error) {
                console.error('Error fetching gift cards:', error);
            } finally {
                setIsLoadingGiftCards(false);
            }
        };

        fetchGiftCards();
    }, [user]);

    // Apply gift card
    const handleApplyGiftCard = async (giftCard: AvailableGiftCard) => {
        setIsApplyingGiftCard(true);
        try {
            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content');
            const response = await fetch('/api/gifting/apply', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken || '',
                },
                body: JSON.stringify({ gift_card_id: giftCard.id }),
            });
            const data = await response.json();
            if (data.success) {
                setSelectedGiftCard(giftCard);
                toast.success('Gift card applied!');
            } else {
                toast.error(data.message || 'Failed to apply gift card');
            }
        } catch {
            toast.error('Failed to apply gift card');
        } finally {
            setIsApplyingGiftCard(false);
        }
    };

    // Remove gift card
    const handleRemoveGiftCard = async () => {
        try {
            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content');
            await fetch('/api/gifting/remove', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken || '',
                },
            });
            setSelectedGiftCard(null);
            toast.success('Gift card removed');
        } catch {
            toast.error('Failed to remove gift card');
        }
    };

    // Default values (will be overridden by API)
    const FLAT_RATE_CHARGE = deliveryOptions.nairobi?.fee ?? 30000;
    const COUNTRYWIDE_CHARGE = deliveryOptions.countrywide?.fee ?? 60000;
    const FREE_SHIPPING_THRESHOLD =
        (deliveryOptions.nairobi?.free_threshold ?? 600000) / 100;

    // Calculate subtotal in KShs for shipping calculation (including gift cards)
    const subtotalInKsh = useMemo(() => {
        const itemsSubtotal = cart.items.reduce((sum, item) => {
            const unitPriceInKsh =
                parseFloat(item.formatted_unit_price.replace(/[^\d.]/g, '')) ||
                0;
            return sum + unitPriceInKsh * item.quantity;
        }, 0);
        const giftCardSubtotal = (cart.gift_card_items || []).reduce(
            (sum, item) => {
                const unitPriceInKsh =
                    parseFloat(
                        item.formatted_unit_price.replace(/[^\d.]/g, ''),
                    ) || 0;
                return sum + unitPriceInKsh * item.quantity;
            },
            0,
        );
        return itemsSubtotal + giftCardSubtotal;
    }, [cart.items, cart.gift_card_items]);

    // Flat rate eligible areas (Nairobi areas)
    const flatRateAreas = useMemo(
        () => [
            'westlands',
            'nairobi cbd',
            'kileleshwa',
            'lavington',
            'karen',
            'parklands',
            'kiambu rd',
            'gigiri',
            'ruaka',
            'kitisuru',
            'lower kabete',
            'muthaiga',
            'ngara',
            'upperhill',
            'city stadium',
            'knh',
            'south b',
            'south c',
            'nyayo stadium',
            'waiyaki way',
            'runda',
            'industrial area',
            'thika rd',
        ],
        [],
    );

    // Check if current address is eligible for flat rate
    const checkFlatRateEligibility = useCallback(
        (city: string, area: string) => {
            const cityLower = city.toLowerCase();
            const areaLower = area.toLowerCase();

            // Check if in Nairobi
            if (cityLower.includes('nairobi')) {
                // Check if area matches flat rate areas
                return flatRateAreas.some(
                    (eligibleArea) =>
                        areaLower.includes(eligibleArea) ||
                        eligibleArea.includes(areaLower),
                );
            }
            return false;
        },
        [flatRateAreas],
    );

    // Function to calculate shipping from zones
    const calculateZoneShipping = useCallback(
        (defaultCharge: number = 0) => {
            if (!data.city || subtotalInKsh <= 0) {
                if (defaultCharge > 0) {
                    const chargeInKsh = defaultCharge / 100;
                    setShippingCharge(`KShs ${chargeInKsh.toFixed(2)}`);
                    setShippingChargeInCents(defaultCharge);
                }
                return;
            }

            setIsCalculatingShipping(true);

            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content');

            // Build query parameters
            const params = new URLSearchParams({
                city: data.city,
                subtotal: subtotalInKsh.toString(),
            });

            if (data.state) {
                params.append('area', data.state);
            }

            fetch(`/checkout/calculate-shipping?${params.toString()}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken || '',
                    Accept: 'application/json',
                },
            })
                .then((res) => res.json())
                .then((result) => {
                    if (result.charge !== undefined) {
                        // Use zone charge if available, otherwise use default
                        const charge =
                            result.charge > 0 ? result.charge : defaultCharge;
                        const chargeInKsh = charge / 100;

                        setShippingCharge(
                            charge === 0
                                ? 'Free Shipping'
                                : `KShs ${chargeInKsh.toFixed(2)}`,
                        );
                        setShippingChargeInCents(charge);
                    } else if (defaultCharge > 0) {
                        // Use default countrywide charge
                        const chargeInKsh = defaultCharge / 100;
                        setShippingCharge(`KShs ${chargeInKsh.toFixed(2)}`);
                        setShippingChargeInCents(defaultCharge);
                    }
                })
                .catch((error) => {
                    console.error('Error calculating shipping:', error);
                    if (defaultCharge > 0) {
                        const chargeInKsh = defaultCharge / 100;
                        setShippingCharge(`KShs ${chargeInKsh.toFixed(2)}`);
                        setShippingChargeInCents(defaultCharge);
                    } else {
                        setShippingCharge('Error calculating shipping');
                    }
                })
                .finally(() => {
                    setIsCalculatingShipping(false);
                });
        },
        [data.city, data.state, subtotalInKsh],
    );

    // Calculate shipping based on selected method and delivery options from API
    useEffect(() => {
        if (data.shipping_method === 'store_pickup') {
            setShippingCharge('KShs 0.00');
            setShippingChargeInCents(0);
            setIsFlatRateEligible(false);
            return;
        }

        // Use delivery options from API (already calculated based on order total)
        if (data.shipping_method === 'flat_rate' && deliveryOptions.nairobi) {
            const nairobiOption = deliveryOptions.nairobi;
            const fee = nairobiOption.fee || 0;

            if (nairobiOption.free || fee === 0) {
                setShippingCharge('Free Shipping');
                setShippingChargeInCents(0);
            } else {
                setShippingCharge(`KShs ${(fee / 100).toFixed(2)}`);
                setShippingChargeInCents(fee);
            }
            setIsFlatRateEligible(true);
            return;
        }

        if (
            data.shipping_method === 'countrywide' &&
            deliveryOptions.countrywide
        ) {
            const countrywideOption = deliveryOptions.countrywide;
            const fee = countrywideOption.fee || 0;

            setShippingCharge(`KShs ${(fee / 100).toFixed(2)}`);
            setShippingChargeInCents(fee);
            setIsFlatRateEligible(false);
            return;
        }

        // Fallback if delivery options not loaded yet
        if (!data.city || subtotalInKsh <= 0) {
            const charge =
                data.shipping_method === 'flat_rate'
                    ? FLAT_RATE_CHARGE
                    : COUNTRYWIDE_CHARGE;
            setShippingCharge(`KShs ${(charge / 100).toFixed(2)}`);
            setShippingChargeInCents(charge);
            setIsFlatRateEligible(false);
        }
    }, [data.shipping_method, deliveryOptions, subtotalInKsh]);

    // Calculate total with dynamic shipping, discount, and gift card
    const discountAmountInKsh = cart.discount?.amount_in_ksh || 0;
    const totalBeforeGiftCard =
        subtotalInKsh + shippingChargeInCents / 100 - discountAmountInKsh;
    // Only deduct what's needed from gift card (min of balance and total)
    const giftCardBalanceInKsh = selectedGiftCard
        ? selectedGiftCard.balance / 100
        : 0;
    const giftCardAmountToUse = Math.min(
        giftCardBalanceInKsh,
        totalBeforeGiftCard,
    );
    const totalWithShipping = Math.max(
        0,
        totalBeforeGiftCard - giftCardAmountToUse,
    );
    const formattedTotal = `KShs ${totalWithShipping.toFixed(2)}`;

    const handleSubmit = () => {
        if (processing) return;

        if (!ageConfirmed) {
            alert(
                'Please confirm that you are 18 years or older and accept the Terms & Conditions.',
            );
            return;
        }

        const isPaymentRedirect = ['mpesa', 'pesapal'].includes(
            data.payment_method,
        );

        transform((formData) => ({
            ...formData,
            terms_accepted: ageConfirmed ? 1 : 0,
            age_confirmed: ageConfirmed ? 1 : 0,
        }));

        post('/checkout', {
            preserveScroll: true,
            onError: () => setIsProcessingPayment(false),
            onStart: () => {
                if (isPaymentRedirect) setIsProcessingPayment(true);
            },
            onSuccess: () => {
                setIsProcessingPayment(false);
            },
            onFinish: () => {
                if (!isPaymentRedirect) setIsProcessingPayment(false);
            },
        });
    };

    return (
        <PublicLayout>
            <Head title="Checkout" />

            <div className="container mx-auto px-4 py-8">
                {/* Breadcrumb */}
                <div className="mb-6">
                    <nav className="flex items-center gap-2 text-sm text-gray-600">
                        <Link href="/" className="hover:text-[#6D182F]">
                            Home
                        </Link>
                        <span>/</span>
                        <Link href="/cart" className="hover:text-[#6D182F]">
                            Cart
                        </Link>
                        <span>/</span>
                        <span className="text-gray-900">Checkout</span>
                    </nav>
                </div>

                {/* Page Title */}
                <h1 className="mb-8 text-center text-3xl font-bold text-gray-900">
                    Checkout
                </h1>

                {/* Payment Processing Overlay */}
                {isProcessingPayment && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-[#6D182F]/95 via-[#8B1E3F]/95 to-[#6D182F]/95 backdrop-blur-sm">
                        <div className="mx-4 max-w-md rounded-2xl bg-white p-10 text-center shadow-2xl">
                            <div className="mb-6 flex justify-center">
                                <Loader2 className="h-16 w-16 animate-spin text-[#6D182F]" />
                            </div>
                            <h3 className="mb-3 text-2xl font-bold text-gray-900">
                                Processing Payment
                            </h3>
                            <p className="mb-4 text-base text-gray-600">
                                Please wait while we redirect you to the secure
                                payment page.
                            </p>
                            <p className="text-sm text-gray-500">
                                You will be redirected automatically in a
                                moment.
                            </p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    {/* Left Column - Forms */}
                    <div className="space-y-8 lg:col-span-2">
                        {/* Billing & Shipping Info */}
                        <div className="rounded-lg border border-gray-200 bg-white p-6">
                            <h2 className="mb-2 text-2xl font-bold text-gray-900">
                                Billing & Shipping Info
                            </h2>
                            <p className="mb-6 text-gray-600">
                                Fill in your details so we can deliver your
                                order hassle-free.
                            </p>

                            <div className="space-y-6">
                                {/* Contact Info */}
                                <div>
                                    {isGuest && (
                                        <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-3">
                                            <p className="mb-2 text-sm text-blue-800">
                                                <strong>Guest Checkout:</strong>{' '}
                                                We'll automatically create an
                                                account for you using your
                                                email. If you already have an
                                                account,{' '}
                                                <Link
                                                    href="/login"
                                                    className="font-semibold underline hover:text-blue-900"
                                                >
                                                    log in here
                                                </Link>{' '}
                                                to use your saved information.
                                            </p>
                                        </div>
                                    )}
                                    {!isGuest && (
                                        <div className="mb-4">
                                            <Link
                                                href="/login"
                                                className="text-sm text-[#6D182F] hover:underline"
                                            >
                                                Already have an account? Log in
                                            </Link>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                                Email *
                                            </label>
                                            <Input
                                                type="email"
                                                value={data.email || ''}
                                                onChange={(e) =>
                                                    setData(
                                                        'email',
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                                className="rounded-lg"
                                                placeholder="your@email.com"
                                            />
                                            {errors.email && (
                                                <p className="mt-1 text-sm text-red-600">
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                                Phone *
                                            </label>
                                            <Input
                                                type="tel"
                                                value={data.phone || ''}
                                                onChange={(e) =>
                                                    setData(
                                                        'phone',
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                                className="rounded-lg"
                                                placeholder="Enter your phone number"
                                            />
                                            {errors.phone && (
                                                <p className="mt-1 text-sm text-red-600">
                                                    {errors.phone}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                                First name *
                                            </label>
                                            <Input
                                                type="text"
                                                value={data.first_name || ''}
                                                onChange={(e) =>
                                                    setData(
                                                        'first_name',
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                                className="rounded-lg"
                                            />
                                            {errors.first_name && (
                                                <p className="mt-1 text-sm text-red-600">
                                                    {errors.first_name}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                                Last name *
                                            </label>
                                            <Input
                                                type="text"
                                                value={data.last_name || ''}
                                                onChange={(e) =>
                                                    setData(
                                                        'last_name',
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                                className="rounded-lg"
                                            />
                                            {errors.last_name && (
                                                <p className="mt-1 text-sm text-red-600">
                                                    {errors.last_name}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Additional Information */}
                                <div>
                                    <h3 className="mb-3 text-lg font-semibold text-gray-900">
                                        Additional information{' '}
                                        <span className="font-normal text-gray-500">
                                            (optional)
                                        </span>
                                    </h3>
                                    <Textarea
                                        value={data.order_notes || ''}
                                        onChange={(e) =>
                                            setData(
                                                'order_notes',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Notes about your order...."
                                        className="min-h-[100px] rounded-lg"
                                    />
                                </div>

                                {/* Shipping Address */}
                                <div>
                                    <h3 className="mb-3 text-lg font-semibold text-gray-900">
                                        Shipping Address
                                    </h3>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                                House number and street name *
                                            </label>
                                            <Input
                                                type="text"
                                                value={data.house_number || ''}
                                                onChange={(e) =>
                                                    setData(
                                                        'house_number',
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                                className="rounded-lg"
                                            />
                                            {errors.house_number && (
                                                <p className="mt-1 text-sm text-red-600">
                                                    {errors.house_number}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                                Apartment, suite, unit, etc.
                                                (optional)
                                            </label>
                                            <Input
                                                type="text"
                                                value={data.apartment || ''}
                                                onChange={(e) =>
                                                    setData(
                                                        'apartment',
                                                        e.target.value,
                                                    )
                                                }
                                                className="rounded-lg"
                                            />
                                        </div>
                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                                    Country *
                                                </label>
                                                <select
                                                    value={
                                                        data.country || 'Kenya'
                                                    }
                                                    onChange={(e) =>
                                                        setData(
                                                            'country',
                                                            e.target.value,
                                                        )
                                                    }
                                                    required
                                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-[#6D182F] focus:outline-none"
                                                >
                                                    <option value="Kenya">
                                                        Kenya
                                                    </option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                                    Town/City *
                                                </label>
                                                <Input
                                                    type="text"
                                                    value={data.city || ''}
                                                    onChange={(e) =>
                                                        setData(
                                                            'city',
                                                            e.target.value,
                                                        )
                                                    }
                                                    required
                                                    className="rounded-lg"
                                                />
                                                {errors.city && (
                                                    <p className="mt-1 text-sm text-red-600">
                                                        {errors.city}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                                    State/territory
                                                </label>
                                                <Input
                                                    type="text"
                                                    value={data.state || ''}
                                                    onChange={(e) =>
                                                        setData(
                                                            'state',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="rounded-lg"
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                                    Postcode
                                                </label>
                                                <Input
                                                    type="text"
                                                    value={data.postcode || ''}
                                                    onChange={(e) =>
                                                        setData(
                                                            'postcode',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="rounded-lg"
                                                    maxLength={20}
                                                />
                                                {errors.postcode && (
                                                    <p className="mt-1 text-sm text-red-600">
                                                        {errors.postcode}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        {!isGuest && (
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    id="create_account"
                                                    checked={
                                                        data.create_account ||
                                                        false
                                                    }
                                                    onChange={(e) =>
                                                        setData(
                                                            'create_account',
                                                            e.target.checked,
                                                        )
                                                    }
                                                    className="h-4 w-4 rounded border-gray-300 text-[#6D182F] focus:ring-[#6D182F]"
                                                />
                                                <label
                                                    htmlFor="create_account"
                                                    className="text-sm text-gray-700"
                                                >
                                                    Create an account?
                                                </label>
                                            </div>
                                        )}
                                        {isGuest && (
                                            <div className="text-sm text-gray-600 italic">
                                                * An account will be
                                                automatically created for you
                                                using your email address
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payment Method */}
                        <div className="rounded-lg border border-gray-200 bg-white p-6">
                            <h2 className="mb-2 text-2xl font-bold text-gray-900">
                                Select Payment Method
                            </h2>
                            <p className="mb-6 text-gray-600">
                                Select your preferred payment option to proceed
                                safely.
                            </p>

                            <div className="mb-6 space-y-4">
                                {/* Pesapal Payment - All methods in one */}
                                <label
                                    className={`flex cursor-pointer items-start gap-4 rounded-lg border-2 p-4 transition-colors ${
                                        data.payment_method === 'pesapal'
                                            ? 'border-[#6D182F] bg-[#6D182F]/5'
                                            : 'border-gray-200 hover:border-[#6D182F]'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="payment_method"
                                        value="pesapal"
                                        checked={
                                            data.payment_method === 'pesapal'
                                        }
                                        onChange={(e) =>
                                            setData(
                                                'payment_method',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 h-4 w-4 text-[#6D182F] focus:ring-[#6D182F]"
                                    />
                                    <div className="flex-1">
                                        <div className="mb-2 flex items-center gap-3">
                                            <span className="font-semibold text-gray-900">
                                                Pesapal
                                            </span>
                                        </div>
                                        <p className="mb-3 text-sm text-gray-600">
                                            Pay securely with M-Pesa, Bank
                                            Transfer, Visa, Mastercard, or
                                            American Express
                                        </p>
                                        {/* Payment method logos */}
                                        <div className="flex flex-wrap items-center gap-3">
                                            {/* M-Pesa Logo */}
                                            <div className="flex items-center gap-1 rounded bg-green-100 px-2 py-1">
                                                <span className="text-xs font-bold text-green-700">
                                                    M-PESA
                                                </span>
                                            </div>
                                            {/* Bank Icon */}
                                            <div className="flex items-center gap-1 rounded bg-blue-100 px-2 py-1">
                                                <span className="text-xs font-bold text-blue-700">
                                                    BANK
                                                </span>
                                            </div>
                                            {/* Visa */}
                                            <span className="text-xs font-medium text-gray-600">
                                                VISA
                                            </span>
                                            <span className="text-xs text-gray-400">
                                                •
                                            </span>
                                            {/* Mastercard */}
                                            <span className="text-xs font-medium text-gray-600">
                                                Mastercard
                                            </span>
                                            <span className="text-xs text-gray-400">
                                                •
                                            </span>
                                            {/* Amex */}
                                            <span className="text-xs font-medium text-gray-600">
                                                Amex
                                            </span>
                                        </div>
                                    </div>
                                </label>

                                {/* M-Pesa Direct Payment */}
                                <label
                                    className={`flex cursor-pointer items-start gap-4 rounded-lg border-2 p-4 transition-colors ${
                                        data.payment_method === 'mpesa'
                                            ? 'border-[#6D182F] bg-[#6D182F]/5'
                                            : 'border-gray-200 hover:border-[#6D182F]'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="payment_method"
                                        value="mpesa"
                                        checked={
                                            data.payment_method === 'mpesa'
                                        }
                                        onChange={(e) =>
                                            setData(
                                                'payment_method',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 h-4 w-4 text-[#6D182F] focus:ring-[#6D182F]"
                                    />
                                    <div className="flex-1">
                                        <div className="mb-2 flex items-center gap-3">
                                            <span className="font-semibold text-gray-900">
                                                M-Pesa (Direct)
                                            </span>
                                            <div className="flex items-center gap-2 rounded bg-green-100 px-3 py-1">
                                                <span className="text-sm font-bold text-green-700">
                                                    M-PESA
                                                </span>
                                            </div>
                                        </div>
                                        <p className="text-sm text-gray-600">
                                            Pay directly via M-Pesa STK Push -
                                            you'll receive a prompt on your
                                            phone to enter PIN
                                        </p>
                                    </div>
                                </label>
                            </div>

                            {/* Terms & Conditions */}
                            <div className="mb-6 space-y-3">
                                <p className="text-sm text-gray-700">
                                    By placing an order I confirm that I'm 18
                                    years or older and accept the{' '}
                                    <Link
                                        href="/terms"
                                        target="_blank"
                                        className="text-[#6D182F] hover:underline"
                                    >
                                        Terms & Conditions
                                    </Link>
                                </p>
                                <div className="flex items-start gap-2">
                                    <input
                                        type="checkbox"
                                        id="age_confirmed"
                                        checked={ageConfirmed}
                                        onChange={(e) =>
                                            setAgeConfirmed(e.target.checked)
                                        }
                                        className="mt-1 h-4 w-4 rounded border-gray-300 text-[#6D182F] focus:ring-[#6D182F]"
                                    />
                                    <label
                                        htmlFor="age_confirmed"
                                        className="text-sm text-gray-700"
                                    >
                                        I have read and agree to the website{' '}
                                        <Link
                                            href="/terms"
                                            target="_blank"
                                            className="text-[#6D182F] hover:underline"
                                        >
                                            Terms & Conditions
                                        </Link>
                                    </label>
                                </div>
                                {!ageConfirmed &&
                                    (errors as Record<string, string>)
                                        .terms_accepted && (
                                        <p className="text-sm text-red-600">
                                            {
                                                (
                                                    errors as Record<
                                                        string,
                                                        string
                                                    >
                                                ).terms_accepted
                                            }
                                        </p>
                                    )}
                                {!ageConfirmed &&
                                    (errors as Record<string, string>)
                                        .age_confirmed && (
                                        <p className="text-sm text-red-600">
                                            {
                                                (
                                                    errors as Record<
                                                        string,
                                                        string
                                                    >
                                                ).age_confirmed
                                            }
                                        </p>
                                    )}
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center justify-between border-t pt-6">
                                <Link
                                    href="/cart"
                                    className="flex items-center gap-2 text-gray-600 transition-colors hover:text-[#6D182F]"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                    Return to cart
                                </Link>
                                <Button
                                    onClick={handleSubmit}
                                    disabled={
                                        processing ||
                                        !ageConfirmed ||
                                        isProcessingPayment
                                    }
                                    className="bg-[#6D182F] px-8 py-6 text-lg font-semibold text-white hover:bg-[#5a1426] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isProcessingPayment
                                        ? 'Redirecting to Payment...'
                                        : processing
                                          ? 'Placing Order...'
                                          : 'Place Order'}
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Cart Summary & Shipping */}
                    <div className="space-y-6 lg:col-span-1">
                        {/* Cart Summary */}
                        <div className="sticky top-4 rounded-lg border border-gray-200 bg-white p-6">
                            <h2 className="mb-4 text-xl font-bold text-gray-900">
                                Cart Summary
                            </h2>

                            {/* Product List */}
                            <div className="mb-6 space-y-4 border-b pb-6">
                                {cart.items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center gap-3"
                                    >
                                        {item.product && (
                                            <>
                                                <img
                                                    src={
                                                        item.product
                                                            .featured_image_url ||
                                                        '/images/placeholder.png'
                                                    }
                                                    alt={item.product.name}
                                                    className="h-16 w-16 rounded object-cover"
                                                />
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {item.product.name}
                                                    </p>
                                                    <p className="text-sm text-gray-600">
                                                        {
                                                            item.formatted_unit_price
                                                        }
                                                    </p>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                ))}
                                {/* Gift Card Items */}
                                {cart.gift_card_items?.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center gap-3"
                                    >
                                        <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#6D182F] via-[#A42062] to-[#B4BB6B]">
                                            {item.featured_image_url ? (
                                                <img
                                                    src={
                                                        item.featured_image_url
                                                    }
                                                    alt={
                                                        item.name || 'Gift Card'
                                                    }
                                                    className="h-full w-full rounded-lg object-cover"
                                                />
                                            ) : (
                                                <Gift className="h-8 w-8 text-white" />
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-gray-900">
                                                {item.name}
                                            </p>
                                            {item.is_gift &&
                                                item.recipient_email && (
                                                    <p className="text-xs text-[#A42062]">
                                                        🎁 Gift for:{' '}
                                                        {item.recipient_email}
                                                    </p>
                                                )}
                                            <p className="text-sm text-gray-600">
                                                {item.formatted_unit_price} ×{' '}
                                                {item.quantity}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Order Totals */}
                            <div className="mb-6 space-y-2 border-b pb-6">
                                <div className="flex justify-between text-gray-600">
                                    <span>Sub Total:</span>
                                    <span>{cart.formatted_subtotal}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>
                                        Discount:
                                        {cart.discount && (
                                            <span className="ml-1 text-xs text-green-600">
                                                ({cart.discount.percentage}% off
                                                -{' '}
                                                {cart.discount.title ||
                                                    `Order #${cart.discount.order_number}`}
                                                )
                                            </span>
                                        )}
                                    </span>
                                    <span
                                        className={
                                            cart.discount
                                                ? 'font-medium text-green-600'
                                                : ''
                                        }
                                    >
                                        {cart.discount
                                            ? `-${cart.discount.formatted_amount}`
                                            : 'KShs 0.00'}
                                    </span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Shipping Charge:</span>
                                    <span>
                                        {isCalculatingShipping ? (
                                            <span className="text-sm text-gray-500">
                                                Calculating...
                                            </span>
                                        ) : (
                                            shippingCharge
                                        )}
                                    </span>
                                </div>
                                {selectedGiftCard &&
                                    giftCardAmountToUse > 0 && (
                                        <div className="flex justify-between text-green-600">
                                            <span className="flex items-center gap-1">
                                                <CreditCard className="h-4 w-4" />
                                                Gift Card (
                                                {selectedGiftCard.code})
                                            </span>
                                            <span>
                                                -KShs{' '}
                                                {giftCardAmountToUse.toFixed(2)}
                                            </span>
                                        </div>
                                    )}
                            </div>

                            {/* Gift Card Section */}
                            {user && availableGiftCards.length > 0 && (
                                <div className="mb-6 border-b pb-6">
                                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
                                        <Gift className="h-4 w-4 text-[#6D182F]" />
                                        Apply Gift Card
                                    </h3>
                                    {selectedGiftCard ? (
                                        <div className="flex items-center justify-between rounded-lg bg-green-50 p-3">
                                            <div>
                                                <p className="font-medium text-green-800">
                                                    {selectedGiftCard.code}
                                                </p>
                                                <p className="text-sm text-green-600">
                                                    Balance:{' '}
                                                    {
                                                        selectedGiftCard.formatted_balance
                                                    }
                                                </p>
                                            </div>
                                            <button
                                                onClick={handleRemoveGiftCard}
                                                className="rounded p-1 text-green-600 hover:bg-green-100"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {isLoadingGiftCards ? (
                                                <div className="flex items-center justify-center py-2">
                                                    <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                                                </div>
                                            ) : (
                                                availableGiftCards.map((gc) => (
                                                    <button
                                                        key={gc.id}
                                                        onClick={() =>
                                                            handleApplyGiftCard(
                                                                gc,
                                                            )
                                                        }
                                                        disabled={
                                                            isApplyingGiftCard
                                                        }
                                                        className="flex w-full items-center justify-between rounded-lg border border-gray-200 p-3 text-left transition-colors hover:border-[#6D182F] hover:bg-[#6D182F]/5"
                                                    >
                                                        <div>
                                                            <p className="font-medium text-gray-900">
                                                                {gc.code}
                                                            </p>
                                                            <p className="text-sm text-gray-500">
                                                                Balance:{' '}
                                                                {
                                                                    gc.formatted_balance
                                                                }
                                                            </p>
                                                        </div>
                                                        <span className="text-sm font-medium text-[#6D182F]">
                                                            Apply
                                                        </span>
                                                    </button>
                                                ))
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Payable Total */}
                            <div className="flex items-center justify-between">
                                <span className="text-lg font-bold text-gray-900">
                                    Payable Total:
                                </span>
                                <span className="text-lg font-bold text-[#6D182F]">
                                    {isCalculatingShipping ? (
                                        <span className="text-sm text-gray-500">
                                            Calculating...
                                        </span>
                                    ) : (
                                        formattedTotal
                                    )}
                                </span>
                            </div>
                        </div>

                        {/* Delivery Method Selection */}
                        <div className="rounded-lg border border-gray-200 bg-white p-6">
                            <h2 className="mb-4 text-xl font-bold text-gray-900">
                                Select Delivery Method
                            </h2>

                            {isLoadingDeliveryOptions ? (
                                <div className="flex items-center justify-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin text-[#6D182F]" />
                                    <span className="ml-2 text-gray-600">
                                        Loading delivery options...
                                    </span>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {/* Store Pickup */}
                                    {deliveryOptions.store_pickup
                                        ?.available && (
                                        <label
                                            className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4 transition-colors ${
                                                data.shipping_method ===
                                                'store_pickup'
                                                    ? 'border-[#6D182F] bg-[#6D182F]/5'
                                                    : 'border-gray-200 hover:border-[#6D182F]'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="shipping_method"
                                                value="store_pickup"
                                                checked={
                                                    data.shipping_method ===
                                                    'store_pickup'
                                                }
                                                onChange={(e) =>
                                                    setData(
                                                        'shipping_method',
                                                        e.target.value,
                                                    )
                                                }
                                                className="mt-1 h-4 w-4 text-[#6D182F] focus:ring-[#6D182F]"
                                            />
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <Package className="h-5 w-5 text-green-600" />
                                                    <span className="font-medium text-gray-900">
                                                        {deliveryOptions
                                                            .store_pickup.free
                                                            ? 'FREE '
                                                            : ''}
                                                        Store Pickup at KENRAIL
                                                        Towers 10AM - 7PM
                                                    </span>
                                                </div>
                                                <span className="text-sm text-gray-600">
                                                    {
                                                        deliveryOptions
                                                            .store_pickup
                                                            .description
                                                    }
                                                    . You may also send your own
                                                    rider.
                                                </span>
                                                <span className="mt-1 block text-sm font-semibold text-green-600">
                                                    {
                                                        deliveryOptions
                                                            .store_pickup
                                                            .message
                                                    }
                                                </span>
                                            </div>
                                        </label>
                                    )}

                                    {/* Inside Nairobi Delivery */}
                                    {deliveryOptions.nairobi?.available && (
                                        <label
                                            className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4 transition-colors ${
                                                data.shipping_method ===
                                                'flat_rate'
                                                    ? 'border-[#6D182F] bg-[#6D182F]/5'
                                                    : 'border-gray-200 hover:border-[#6D182F]'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="shipping_method"
                                                value="flat_rate"
                                                checked={
                                                    data.shipping_method ===
                                                    'flat_rate'
                                                }
                                                onChange={(e) =>
                                                    setData(
                                                        'shipping_method',
                                                        e.target.value,
                                                    )
                                                }
                                                className="mt-1 h-4 w-4 text-[#6D182F] focus:ring-[#6D182F]"
                                            />
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <Truck className="h-5 w-5 text-blue-600" />
                                                    <span className="font-medium text-gray-900">
                                                        Inside Nairobi
                                                    </span>
                                                    {deliveryOptions.nairobi
                                                        .free && (
                                                        <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                                                            FREE
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="text-sm text-gray-600">
                                                    Orders above{' '}
                                                    {
                                                        deliveryOptions.nairobi
                                                            .free_threshold_formatted
                                                    }{' '}
                                                    get free delivery. Below
                                                    that, delivery fee is KES{' '}
                                                    {(
                                                        (deliveryOptions.nairobi
                                                            .fee || 30000) / 100
                                                    ).toLocaleString()}
                                                    .
                                                </span>
                                                <span
                                                    className={`mt-1 block text-sm font-semibold ${deliveryOptions.nairobi.free ? 'text-green-600' : 'text-[#6D182F]'}`}
                                                >
                                                    {data.shipping_method ===
                                                        'flat_rate' &&
                                                    isCalculatingShipping ? (
                                                        <span className="text-gray-500">
                                                            Calculating...
                                                        </span>
                                                    ) : data.shipping_method ===
                                                      'flat_rate' ? (
                                                        shippingCharge
                                                    ) : (
                                                        deliveryOptions.nairobi
                                                            .message
                                                    )}
                                                </span>
                                                {data.shipping_method ===
                                                    'flat_rate' &&
                                                    !isFlatRateEligible &&
                                                    data.city && (
                                                        <span className="mt-1 block text-xs text-[#A42062]">
                                                            * Location may
                                                            require countrywide
                                                            delivery rates.
                                                        </span>
                                                    )}
                                            </div>
                                        </label>
                                    )}

                                    {/* Countrywide Delivery */}
                                    {deliveryOptions.countrywide?.available && (
                                        <label
                                            className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4 transition-colors ${
                                                data.shipping_method ===
                                                'countrywide'
                                                    ? 'border-[#6D182F] bg-[#6D182F]/5'
                                                    : 'border-gray-200 hover:border-[#6D182F]'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="shipping_method"
                                                value="countrywide"
                                                checked={
                                                    data.shipping_method ===
                                                    'countrywide'
                                                }
                                                onChange={(e) =>
                                                    setData(
                                                        'shipping_method',
                                                        e.target.value,
                                                    )
                                                }
                                                className="mt-1 h-4 w-4 text-[#6D182F] focus:ring-[#6D182F]"
                                            />
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <Globe className="h-5 w-5 text-purple-600" />
                                                    <span className="font-medium text-gray-900">
                                                        Outside Nairobi
                                                        (Countrywide)
                                                    </span>
                                                </div>
                                                <span className="text-sm text-gray-600">
                                                    Delivery fee: KES{' '}
                                                    {(
                                                        (deliveryOptions
                                                            .countrywide.fee ||
                                                            60000) / 100
                                                    ).toLocaleString()}{' '}
                                                    for up to{' '}
                                                    {deliveryOptions.countrywide
                                                        .bottle_limit || 6}{' '}
                                                    bottles. Additional charges
                                                    may apply for more items.
                                                </span>
                                                <span className="mt-1 block text-sm font-semibold text-[#6D182F]">
                                                    {data.shipping_method ===
                                                        'countrywide' &&
                                                    isCalculatingShipping ? (
                                                        <span className="text-gray-500">
                                                            Calculating...
                                                        </span>
                                                    ) : data.shipping_method ===
                                                      'countrywide' ? (
                                                        shippingCharge
                                                    ) : (
                                                        deliveryOptions
                                                            .countrywide.message
                                                    )}
                                                </span>
                                            </div>
                                        </label>
                                    )}
                                </div>
                            )}

                            {/* Address Display */}
                            {data.city && (
                                <div className="mt-4 rounded-lg bg-gray-50 p-3">
                                    <p className="text-sm text-gray-700">
                                        <strong>Shipping to:</strong>{' '}
                                        {data.house_number}{' '}
                                        {data.apartment &&
                                            `${data.apartment}, `}
                                        {data.city}
                                        {data.state && `, ${data.state}`}
                                        {data.postcode && `, ${data.postcode}`}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setData('city', '');
                                            setData('state', '');
                                            setData('house_number', '');
                                            setData('apartment', '');
                                            setData('postcode', '');
                                        }}
                                        className="mt-2 text-sm text-[#6D182F] hover:underline"
                                    >
                                        Change address
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
