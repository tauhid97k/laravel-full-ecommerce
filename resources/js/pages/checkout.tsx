import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import PublicLayout from '@/layouts/public-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ChevronLeft } from 'lucide-react';
import { useState } from 'react';

interface CartItem {
    id: number;
    product_id: number;
    quantity: number;
    formatted_unit_price: string;
    formatted_total: string;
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

interface CheckoutProps {
    cart: {
        items: CartItem[];
        formatted_subtotal: string;
        shipping_label: string;
        formatted_total: string;
    };
    paymentMethods: PaymentMethod[];
    user: {
        name: string;
        email: string;
    } | null;
    isGuest?: boolean;
    redirect_url?: string;
    should_redirect?: boolean;
}

export default function Checkout({ cart, paymentMethods, user, isGuest = false, redirect_url, should_redirect }: CheckoutProps) {
    const { flash } = usePage().props as { flash?: { success?: string; error?: string } };
    
    // Separate state for checkbox to prevent form reset
    const [ageConfirmed, setAgeConfirmed] = useState(false);
    
    const { data, setData, post, processing, errors, transform } = useForm({
        email: user?.email || '',
        phone: '',
        first_name: user?.name?.split(' ')[0] || '',
        last_name: user?.name?.split(' ').slice(1).join(' ') || '',
        order_notes: '',
        house_number: '',
        apartment: '',
        country: 'Kenya',
        city: '',
        state: '',
        postcode: '',
        create_account: isGuest,
        payment_method: 'mpesa',
        shipping_method: 'store_pickup',
    });

    const [isProcessingPayment, setIsProcessingPayment] = useState(false);
    
    // Shipping calculation state
    const [shippingCharge, setShippingCharge] = useState('KShs 0.00');
    const [shippingChargeInCents, setShippingChargeInCents] = useState(0);
    const [isCalculatingShipping, setIsCalculatingShipping] = useState(false);
    const [shippingZoneName, setShippingZoneName] = useState('');
    const [isFlatRateEligible, setIsFlatRateEligible] = useState(false);
    
    // Calculate subtotal in KShs for shipping calculation
    const subtotalInKsh = cart.items.reduce((sum, item) => {
        const unitPriceInKsh = parseFloat(item.formatted_unit_price.replace(/[^\d.]/g, '')) || 0;
        return sum + (unitPriceInKsh * item.quantity);
    }, 0);
    
    // Flat rate eligible areas (Nairobi areas)
    const flatRateAreas = [
        'westlands', 'nairobi cbd', 'kileleshwa', 'lavington', 'karen', 'parklands',
        'kiambu rd', 'gigiri', 'ruaka', 'kitisuru', 'lower kabete', 'muthaiga',
        'ngara', 'upperhill', 'city stadium', 'knh', 'south b', 'south c',
        'nyayo stadium', 'waiyaki way', 'runda', 'industrial area', 'thika rd'
    ];
    
    // Check if current address is eligible for flat rate
    const checkFlatRateEligibility = (city: string, area: string) => {
        const cityLower = city.toLowerCase();
        const areaLower = area.toLowerCase();
        
        // Check if in Nairobi
        if (cityLower.includes('nairobi')) {
            // Check if area matches flat rate areas
            return flatRateAreas.some(eligibleArea => 
                areaLower.includes(eligibleArea) || eligibleArea.includes(areaLower)
            );
        }
        return false;
    };
    
    // Function to calculate shipping from zones
    const calculateZoneShipping = (defaultCharge: number = 0) => {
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
                'Accept': 'application/json',
            },
        })
            .then(res => res.json())
            .then(result => {
                if (result.charge !== undefined) {
                    // Use zone charge if available, otherwise use default
                    const charge = result.charge > 0 ? result.charge : defaultCharge;
                    const chargeInKsh = charge / 100;
                    
                    setShippingCharge(charge === 0 ? 'Free Shipping' : `KShs ${chargeInKsh.toFixed(2)}`);
                    setShippingChargeInCents(charge);
                    setShippingZoneName(result.zone_name || '');
                } else if (defaultCharge > 0) {
                    // Use default countrywide charge
                    const chargeInKsh = defaultCharge / 100;
                    setShippingCharge(`KShs ${chargeInKsh.toFixed(2)}`);
                    setShippingChargeInCents(defaultCharge);
                    setShippingZoneName('Countrywide');
                }
            })
            .catch(error => {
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
    };
    
    // Calculate shipping based on selected method and address
    useEffect(() => {
        // Store pickup is always free
        if (data.shipping_method === 'store_pickup') {
            setShippingCharge('KShs 0.00');
            setShippingChargeInCents(0);
            setShippingZoneName('Store Pickup');
            setIsFlatRateEligible(false);
            return;
        }

        // For flat_rate and countrywide, we need address
        if (!data.city || subtotalInKsh <= 0) {
            if (data.shipping_method === 'flat_rate') {
                setShippingCharge('KShs 300.00');
                setShippingChargeInCents(30000);
            } else if (data.shipping_method === 'countrywide') {
                setShippingCharge('KShs 999.00');
                setShippingChargeInCents(99900);
            }
            setShippingZoneName('');
            setIsFlatRateEligible(false);
            return;
        }

        // Check flat rate eligibility
        const eligibleForFlatRate = checkFlatRateEligibility(data.city, data.state || '');
        setIsFlatRateEligible(eligibleForFlatRate);

        // Flat rate: KShs 300 for eligible areas, only if order is below KShs 6,000
        if (data.shipping_method === 'flat_rate') {
            if (eligibleForFlatRate && subtotalInKsh < 6000) {
                setShippingCharge('KShs 300.00');
                setShippingChargeInCents(30000);
                setShippingZoneName('Nairobi Flat Rate');
            } else if (eligibleForFlatRate && subtotalInKsh >= 6000) {
                // Free shipping for orders above 6000 in eligible areas
                setShippingCharge('Free Shipping');
                setShippingChargeInCents(0);
                setShippingZoneName('Nairobi (Free Shipping)');
            } else {
                // Not eligible for flat rate, use zone-based calculation
                calculateZoneShipping(30000); // Default to 300 if zone not found
            }
            return;
        }

        // Countrywide: KShs 999 default, but check zones first
        if (data.shipping_method === 'countrywide') {
            calculateZoneShipping(99900); // Default 999 in cents
        }
    }, [data.shipping_method, data.city, data.state, subtotalInKsh]);
    
    // Calculate total with dynamic shipping
    const totalWithShipping = subtotalInKsh + (shippingChargeInCents / 100);
    const formattedTotal = `KShs ${totalWithShipping.toFixed(2)}`;

    // Handle redirect if we got a redirect URL from the backend
    useEffect(() => {
        if (should_redirect && redirect_url) {
            console.log('Redirecting to payment page:', redirect_url);
            setIsProcessingPayment(true);
            // Redirect immediately
            window.location.href = redirect_url;
        }
    }, [should_redirect, redirect_url]);

    const handleSubmit = () => {
        console.log('Form submitted', {
            payment_method: data.payment_method,
            age_confirmed: ageConfirmed,
            data: data,
        });
        
        if (!ageConfirmed) {
            console.log('Age not confirmed, stopping submission');
            alert('Please confirm that you are 18 years or older and accept the Terms & Conditions.');
            return;
        }

        console.log('Submitting to /checkout...');
        console.log('Current form data:', JSON.stringify(data, null, 2));
        console.log('Country value:', data.country);
        console.log('Shipping method value:', data.shipping_method);
        console.log('Age confirmed:', ageConfirmed);

        // Set processing state for payment methods that redirect (M-Pesa and Pesapal)
        // Card payments don't redirect, they complete the order directly
        const isPaymentRedirect = data.payment_method === 'mpesa' || data.payment_method === 'pesapal';
        if (isPaymentRedirect) {
            setIsProcessingPayment(true);
        }

        // Use Inertia's transform method to add checkbox data before submission
        transform((formData) => {
            const transformed = {
                ...formData,
                terms_accepted: ageConfirmed ? 1 : 0,
                age_confirmed: ageConfirmed ? 1 : 0,
            };
            console.log('Transformed data:', JSON.stringify(transformed, null, 2));
            return transformed;
        });
        
        post('/checkout', {
            preserveScroll: true,
            onStart: () => {
                console.log('Request started');
            },
            onProgress: () => {
                console.log('Request in progress');
            },
            onError: (errors) => {
                console.error('Checkout errors:', errors);
                console.error('Detailed errors:', JSON.stringify(errors, null, 2));
                setIsProcessingPayment(false);
                
                // Show error in a more visible way
                if (errors.message) {
                    alert('Error: ' + errors.message);
                } else if (typeof errors === 'string') {
                    alert('Error: ' + errors);
                } else {
                    // Show all validation errors
                    const errorMessages = Object.entries(errors)
                        .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
                        .join('\n');
                    alert('Validation errors:\n' + errorMessages);
                }
            },
            onSuccess: (page) => {
                console.log('Request successful', page);
                
                // For payment redirects (M-Pesa and Pesapal), check if we got a redirect URL
                if (isPaymentRedirect) {
                    console.log('Payment redirect expected, checking for redirect URL...');
                    
                    // Check if we have a redirect URL in the response props
                    if (page?.props?.redirect_url) {
                        console.log('Found redirect URL in props:', page.props.redirect_url);
                        setIsProcessingPayment(true);
                        // Redirect immediately to Pesapal payment page
                        window.location.href = page.props.redirect_url;
                        return;
                    }
                    
                    // If redirect URL not found, wait a moment and check again
                    setTimeout(() => {
                        if (window.location.pathname === '/checkout' && isProcessingPayment) {
                            console.warn('Still on checkout page, redirect may have failed');
                            setIsProcessingPayment(false);
                            alert('Payment redirect failed. Please check your payment settings or try again.');
                        }
                    }, 1000);
                } else {
                    // For card payments, order is completed, no redirect needed
                    // The backend will redirect to orders page
                    setIsProcessingPayment(false);
                    console.log('Card payment - order completed, redirecting to orders page...');
                }
            },
            onFinish: () => {
                console.log('Request finished');
                // For card payments, reset processing state
                // For M-Pesa/Pesapal, keep processing state until redirect happens
                if (!isPaymentRedirect) {
                    setIsProcessingPayment(false);
                }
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
                        <Link href="/" className="hover:text-[#6D182F]">Home</Link>
                        <span>/</span>
                        <Link href="/cart" className="hover:text-[#6D182F]">Cart</Link>
                        <span>/</span>
                        <span className="text-gray-900">Checkout</span>
                    </nav>
                </div>

                {/* Page Title */}
                <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">Checkout</h1>

                {/* Flash Messages */}
                {flash?.success && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
                        {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
                        {flash.error}
                    </div>
                )}

                {/* Payment Processing Overlay */}
                {isProcessingPayment && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-8 max-w-md mx-4 text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6D182F] mx-auto mb-4"></div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">Processing Payment</h3>
                            <p className="text-gray-600 mb-4">
                                Please wait while we redirect you to the secure payment page...
                            </p>
                            <p className="text-sm text-gray-500">
                                You will be redirected automatically in a moment.
                            </p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Forms */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Billing & Shipping Info */}
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Billing & Shipping Info</h2>
                            <p className="text-gray-600 mb-6">
                                Fill in your details so we can deliver your order hassle-free.
                            </p>

                            <div className="space-y-6">
                                {/* Contact Info */}
                                <div>
                                    {isGuest && (
                                        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                            <p className="text-sm text-blue-800 mb-2">
                                                <strong>Guest Checkout:</strong> We'll automatically create an account for you using your email. 
                                                If you already have an account,{' '}
                                                <Link href="/login" className="font-semibold underline hover:text-blue-900">
                                                    log in here
                                                </Link>
                                                {' '}to use your saved information.
                                            </p>
                                        </div>
                                    )}
                                    {!isGuest && (
                                        <div className="mb-4">
                                            <Link href="/login" className="text-sm text-[#6D182F] hover:underline">
                                                Already have an account? Log in
                                            </Link>
                                        </div>
                                    )}
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Email *
                                            </label>
                                            <Input
                                                type="email"
                                                value={data.email || ''}
                                                onChange={(e) => setData('email', e.target.value)}
                                                required
                                                className="rounded-lg"
                                                placeholder="your@email.com"
                                            />
                                            {errors.email && (
                                                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Phone *
                                            </label>
                                            <Input
                                                type="tel"
                                                value={data.phone || ''}
                                                onChange={(e) => setData('phone', e.target.value)}
                                                required
                                                className="rounded-lg"
                                                placeholder="Enter your phone number"
                                            />
                                            {errors.phone && (
                                                <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                First name *
                                            </label>
                                            <Input
                                                type="text"
                                                value={data.first_name || ''}
                                                onChange={(e) => setData('first_name', e.target.value)}
                                                required
                                                className="rounded-lg"
                                            />
                                            {errors.first_name && (
                                                <p className="mt-1 text-sm text-red-600">{errors.first_name}</p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Last name *
                                            </label>
                                            <Input
                                                type="text"
                                                value={data.last_name || ''}
                                                onChange={(e) => setData('last_name', e.target.value)}
                                                required
                                                className="rounded-lg"
                                            />
                                            {errors.last_name && (
                                                <p className="mt-1 text-sm text-red-600">{errors.last_name}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Additional Information */}
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                                        Additional information <span className="text-gray-500 font-normal">(optional)</span>
                                    </h3>
                                    <Textarea
                                        value={data.order_notes || ''}
                                        onChange={(e) => setData('order_notes', e.target.value)}
                                        placeholder="Notes about your order...."
                                        className="rounded-lg min-h-[100px]"
                                    />
                                </div>

                                {/* Shipping Address */}
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Shipping Address</h3>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                House number and street name *
                                            </label>
                                            <Input
                                                type="text"
                                                value={data.house_number || ''}
                                                onChange={(e) => setData('house_number', e.target.value)}
                                                required
                                                className="rounded-lg"
                                            />
                                            {errors.house_number && (
                                                <p className="mt-1 text-sm text-red-600">{errors.house_number}</p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Apartment, suite, unit, etc. (optional)
                                            </label>
                                            <Input
                                                type="text"
                                                value={data.apartment || ''}
                                                onChange={(e) => setData('apartment', e.target.value)}
                                                className="rounded-lg"
                                            />
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Country *
                                                </label>
                                                <select
                                                    value={data.country || 'Kenya'}
                                                    onChange={(e) => setData('country', e.target.value)}
                                                    required
                                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6D182F]"
                                                >
                                                    <option value="Kenya">Kenya</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Town/City *
                                                </label>
                                                <Input
                                                    type="text"
                                                    value={data.city || ''}
                                                    onChange={(e) => setData('city', e.target.value)}
                                                    required
                                                    className="rounded-lg"
                                                />
                                                {errors.city && (
                                                    <p className="mt-1 text-sm text-red-600">{errors.city}</p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    State/territory
                                                </label>
                                                <Input
                                                    type="text"
                                                    value={data.state || ''}
                                                    onChange={(e) => setData('state', e.target.value)}
                                                    className="rounded-lg"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Postcode
                                                </label>
                                                <Input
                                                    type="text"
                                                    value={data.postcode || ''}
                                                    onChange={(e) => setData('postcode', e.target.value)}
                                                    className="rounded-lg"
                                                    maxLength={20}
                                                />
                                                {errors.postcode && (
                                                    <p className="mt-1 text-sm text-red-600">{errors.postcode}</p>
                                                )}
                                            </div>
                                        </div>
                                        {!isGuest && (
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    id="create_account"
                                                    checked={data.create_account || false}
                                                    onChange={(e) => setData('create_account', e.target.checked)}
                                                    className="h-4 w-4 text-[#6D182F] focus:ring-[#6D182F] border-gray-300 rounded"
                                                />
                                                <label htmlFor="create_account" className="text-sm text-gray-700">
                                                    Create an account?
                                                </label>
                                            </div>
                                        )}
                                        {isGuest && (
                                            <div className="text-sm text-gray-600 italic">
                                                * An account will be automatically created for you using your email address
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payment Method */}
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Payment Method</h2>
                                    <p className="text-gray-600 mb-6">
                                        Select your preferred payment option to proceed safely.
                                    </p>

                                    <div className="space-y-4 mb-6">
                                        {/* M-Pesa Payment */}
                                        <label className={`flex items-start gap-4 p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                                            data.payment_method === 'mpesa' 
                                                ? 'border-[#6D182F] bg-[#6D182F]/5' 
                                                : 'border-gray-200 hover:border-[#6D182F]'
                                        }`}>
                                            <input
                                                type="radio"
                                                name="payment_method"
                                                value="mpesa"
                                                checked={data.payment_method === 'mpesa'}
                                                onChange={(e) => setData('payment_method', e.target.value)}
                                                className="mt-1 h-4 w-4 text-[#6D182F] focus:ring-[#6D182F]"
                                            />
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3">
                                                    <span className="font-semibold text-gray-900">M-Pesa Payment</span>
                                                    <div className="flex items-center gap-2 px-3 py-1 bg-green-100 rounded">
                                                        <span className="text-green-700 font-bold text-sm">M-PESA</span>
                                                    </div>
                                                </div>
                                                <p className="text-sm text-gray-600 mt-1">
                                                    Pay securely via M-Pesa through Pesapal gateway
                                                </p>
                                            </div>
                                        </label>

                                        {/* Pesapal Payment */}
                                        <label className={`flex items-start gap-4 p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                                            data.payment_method === 'pesapal' 
                                                ? 'border-[#6D182F] bg-[#6D182F]/5' 
                                                : 'border-gray-200 hover:border-[#6D182F]'
                                        }`}>
                                            <input
                                                type="radio"
                                                name="payment_method"
                                                value="pesapal"
                                                checked={data.payment_method === 'pesapal'}
                                                onChange={(e) => setData('payment_method', e.target.value)}
                                                className="mt-1 h-4 w-4 text-[#6D182F] focus:ring-[#6D182F]"
                                            />
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <span className="font-semibold text-gray-900">Pesapal Payment</span>
                                                    <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 rounded">
                                                        <span className="text-blue-700 font-bold text-sm">PESAPAL</span>
                                                    </div>
                                                </div>
                                                <p className="text-sm text-gray-600">
                                                    Pay securely with M-Pesa, Airtel Money, Visa, Mastercard and more
                                                </p>
                                            </div>
                                        </label>

                                        {/* Credit Card Payment */}
                                        <label className={`flex items-start gap-4 p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                                            data.payment_method === 'card' 
                                                ? 'border-[#6D182F] bg-[#6D182F]/5' 
                                                : 'border-gray-200 hover:border-[#6D182F]'
                                        }`}>
                                            <input
                                                type="radio"
                                                name="payment_method"
                                                value="card"
                                                checked={data.payment_method === 'card'}
                                                onChange={(e) => setData('payment_method', e.target.value)}
                                                className="mt-1 h-4 w-4 text-[#6D182F] focus:ring-[#6D182F]"
                                            />
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <span className="font-semibold text-gray-900">Credit Card/Debit Card Payment</span>
                                                </div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-xs text-gray-600 font-medium">VISA</span>
                                                    <span className="text-xs text-gray-400">•</span>
                                                    <span className="text-xs text-gray-600 font-medium">Mastercard</span>
                                                    <span className="text-xs text-gray-400">•</span>
                                                    <span className="text-xs text-gray-600 font-medium">American Express</span>
                                                </div>
                                                <p className="text-sm text-gray-600">
                                                    Order will be created and payment can be processed manually
                                                </p>
                                            </div>
                                        </label>
                                    </div>

                                    {/* Terms & Conditions */}
                                    <div className="space-y-3 mb-6">
                                        <p className="text-sm text-gray-700">
                                            By placing an order I confirm that I'm 18 years or older and accept the{' '}
                                            <Link href="#" className="text-[#6D182F] hover:underline">Terms & Conditions</Link>
                                        </p>
                                        <div className="flex items-start gap-2">
                                            <input
                                                type="checkbox"
                                                id="age_confirmed"
                                                checked={ageConfirmed}
                                                onChange={(e) => setAgeConfirmed(e.target.checked)}
                                                className="mt-1 h-4 w-4 text-[#6D182F] focus:ring-[#6D182F] border-gray-300 rounded"
                                            />
                                            <label htmlFor="age_confirmed" className="text-sm text-gray-700">
                                                I have read and agree to the website{' '}
                                                <Link href="#" className="text-[#6D182F] hover:underline">Terms & Conditions</Link>
                                            </label>
                                        </div>
                                        {!ageConfirmed && (errors as any).terms_accepted && (
                                            <p className="text-sm text-red-600">{(errors as any).terms_accepted}</p>
                                        )}
                                        {!ageConfirmed && (errors as any).age_confirmed && (
                                            <p className="text-sm text-red-600">{(errors as any).age_confirmed}</p>
                                        )}
                                    </div>

                            {/* Action Buttons */}
                            <div className="flex items-center justify-between pt-6 border-t">
                                <Link
                                    href="/cart"
                                    className="flex items-center gap-2 text-gray-600 hover:text-[#6D182F] transition-colors"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                    Return to cart
                                </Link>
                                <Button
                                    onClick={handleSubmit}
                                    disabled={processing || !ageConfirmed || isProcessingPayment}
                                    className="bg-[#6D182F] hover:bg-[#5a1426] text-white px-8 py-6 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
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
                    <div className="lg:col-span-1 space-y-6">
                        {/* Cart Summary */}
                        <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-4">
                            <h2 className="text-xl font-bold text-gray-900 mb-4">Cart Summary</h2>
                            
                            {/* Product List */}
                            <div className="space-y-4 mb-6 pb-6 border-b">
                                {cart.items.map((item) => (
                                    <div key={item.id} className="flex items-center gap-3">
                                        {item.product && (
                                            <>
                                                <img
                                                    src={item.product.featured_image_url || '/images/placeholder.png'}
                                                    alt={item.product.name}
                                                    className="w-16 h-16 object-cover rounded"
                                                />
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {item.product.name}
                                                    </p>
                                                    <p className="text-sm text-gray-600">{item.formatted_unit_price}</p>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* Order Totals */}
                            <div className="space-y-2 mb-6 pb-6 border-b">
                                <div className="flex justify-between text-gray-600">
                                    <span>Sub Total:</span>
                                    <span>{cart.formatted_subtotal}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Discount:</span>
                                    <span>KShs 0.00</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Shipping Charge:</span>
                                    <span>
                                        {isCalculatingShipping ? (
                                            <span className="text-sm text-gray-500">Calculating...</span>
                                        ) : (
                                            shippingCharge
                                        )}
                                    </span>
                                </div>
                                {shippingZoneName && (
                                    <div className="text-xs text-gray-500 italic">
                                        Zone: {shippingZoneName}
                                    </div>
                                )}
                            </div>

                            {/* Payable Total */}
                            <div className="flex justify-between items-center">
                                <span className="text-lg font-bold text-gray-900">Payable Total:</span>
                                <span className="text-lg font-bold text-[#6D182F]">
                                    {isCalculatingShipping ? (
                                        <span className="text-sm text-gray-500">Calculating...</span>
                                    ) : (
                                        formattedTotal
                                    )}
                                </span>
                            </div>
                        </div>

                        {/* Delivery Method Selection */}
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                            <h2 className="text-xl font-bold text-gray-900 mb-4">Select Delivery Method</h2>
                            
                            <div className="space-y-3">
                                {/* Store Pickup */}
                                <label className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                                    data.shipping_method === 'store_pickup' 
                                        ? 'border-[#6D182F] bg-[#6D182F]/5' 
                                        : 'border-gray-200 hover:border-[#6D182F]'
                                }`}>
                                    <input
                                        type="radio"
                                        name="shipping_method"
                                        value="store_pickup"
                                        checked={data.shipping_method === 'store_pickup'}
                                        onChange={(e) => setData('shipping_method', e.target.value)}
                                        className="mt-1 h-4 w-4 text-[#6D182F] focus:ring-[#6D182F]"
                                    />
                                    <div className="flex-1">
                                        <span className="font-medium text-gray-900 block">
                                            FREE Store Pickup at KENRAIL Towers 10AM - 7PM
                                        </span>
                                        <span className="text-sm text-gray-600">
                                            You may also send your own rider.
                                        </span>
                                        <span className="text-sm font-semibold text-[#6D182F] block mt-1">
                                            KShs 0.00
                                        </span>
                                    </div>
                                </label>

                                {/* Flat Rate Delivery */}
                                <label className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                                    data.shipping_method === 'flat_rate' 
                                        ? 'border-[#6D182F] bg-[#6D182F]/5' 
                                        : 'border-gray-200 hover:border-[#6D182F]'
                                }`}>
                                    <input
                                        type="radio"
                                        name="shipping_method"
                                        value="flat_rate"
                                        checked={data.shipping_method === 'flat_rate'}
                                        onChange={(e) => setData('shipping_method', e.target.value)}
                                        className="mt-1 h-4 w-4 text-[#6D182F] focus:ring-[#6D182F]"
                                    />
                                    <div className="flex-1">
                                        <span className="font-medium text-gray-900 block">
                                            Ksh. 300 Flat Rate Delivery Charge
                                        </span>
                                        <span className="text-sm text-gray-600">
                                            For orders below Ksh 6,000 in Westlands, Nairobi CBD, Kileleshwa, Lavington, Karen, Parklands, Kiambu Rd, Gigiri, Ruaka, Kitisuru, Lower Kabete, Muthaiga, Ngara, Upperhill, City Stadium, KNH, South B/C, Nyayo Stadium, Waiyaki Way, Runda, Industrial Area, Thika Rd. For other locations, Call/Whatsapp 0700004499 we work it out together.
                                        </span>
                                        <span className="text-sm font-semibold text-[#6D182F] block mt-1">
                                            {data.shipping_method === 'flat_rate' && isCalculatingShipping ? (
                                                <span className="text-gray-500">Calculating...</span>
                                            ) : (
                                                data.shipping_method === 'flat_rate' ? shippingCharge : 'KShs 300.00'
                                            )}
                                        </span>
                                        {data.shipping_method === 'flat_rate' && !isFlatRateEligible && data.city && (
                                            <span className="text-xs text-orange-600 block mt-1">
                                                * Not eligible for flat rate. Please select countrywide delivery or contact us.
                                            </span>
                                        )}
                                    </div>
                                </label>

                                {/* Countrywide Delivery */}
                                <label className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                                    data.shipping_method === 'countrywide' 
                                        ? 'border-[#6D182F] bg-[#6D182F]/5' 
                                        : 'border-gray-200 hover:border-[#6D182F]'
                                }`}>
                                    <input
                                        type="radio"
                                        name="shipping_method"
                                        value="countrywide"
                                        checked={data.shipping_method === 'countrywide'}
                                        onChange={(e) => setData('shipping_method', e.target.value)}
                                        className="mt-1 h-4 w-4 text-[#6D182F] focus:ring-[#6D182F]"
                                    />
                                    <div className="flex-1">
                                        <span className="font-medium text-gray-900 block">
                                            We deliver countrywide in Kenya
                                        </span>
                                        <span className="text-sm text-gray-600">
                                            For delivery rates outside of Nairobi, please Call/Whatsapp 0700004499 so we can give you the exact rates based on your location.
                                        </span>
                                        <span className="text-sm font-semibold text-[#6D182F] block mt-1">
                                            {data.shipping_method === 'countrywide' && isCalculatingShipping ? (
                                                <span className="text-gray-500">Calculating...</span>
                                            ) : (
                                                data.shipping_method === 'countrywide' ? shippingCharge : 'KShs 999.00'
                                            )}
                                        </span>
                                        {data.shipping_method === 'countrywide' && shippingZoneName && (
                                            <span className="text-xs text-gray-500 block mt-1">
                                                Zone: {shippingZoneName}
                                            </span>
                                        )}
                                    </div>
                                </label>
                            </div>
                            
                            {/* Address Display */}
                            {data.city && (
                                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-700">
                                        <strong>Shipping to:</strong> {data.house_number} {data.apartment && `${data.apartment}, `}
                                        {data.city}{data.state && `, ${data.state}`}{data.postcode && `, ${data.postcode}`}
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
                                        className="text-sm text-[#6D182F] hover:underline mt-2"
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

