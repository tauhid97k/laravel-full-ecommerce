import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useEchoNotification } from '@laravel/echo-react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle, Clock, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface OrderItem {
    id: number;
    product_name: string;
    quantity: number;
    unit_price: number;
    total: number;
    product: {
        id: number;
        name: string;
        featured_image_url: string;
    } | null;
}

interface Order {
    id: number;
    order_number: string;
    total: number;
    formatted_total: string;
    payment_status: string;
    status: string;
    items: OrderItem[];
    shipping_phone: string;
}

interface Transaction {
    id: number;
    transaction_number: string;
    status: string;
    gateway_transaction_id: string | null;
}

interface PageProps {
    order: Order;
    transaction: Transaction | null;
    auth: {
        user: {
            id: number;
        };
    };
    [key: string]: unknown;
}

export default function CheckoutPending() {
    const { order, auth } = usePage<PageProps>().props;
    
    // Initialize status based on order payment_status
    const initialStatus: 'pending' | 'completed' | 'failed' = 
        order.payment_status === 'paid' ? 'completed' : 
        order.payment_status === 'failed' ? 'failed' : 'pending';
    const initialMessage = 
        order.payment_status === 'paid' ? 'Payment already completed!' :
        order.payment_status === 'failed' ? 'Payment failed. Please try again.' :
        'Check your phone for the M-Pesa prompt';
    
    const [status, setStatus] = useState(initialStatus);
    const [message, setMessage] = useState(initialMessage);

    // Listen for real-time payment completion via Echo WebSocket
    useEchoNotification(
        `App.Models.User.${auth.user.id}`,
        (notification: Record<string, unknown>) => {
            // Check if this is a payment completion notification
            if (notification.type === 'payment.completed') {
                const event = notification.data as { order_id: number; status: string; message?: string };
                if (event.order_id === order.id) {
                    if (event.status === 'completed') {
                        setStatus('completed');
                        setMessage(event.message || 'Payment completed successfully!');
                        toast.success('Payment Successful', {
                            description: 'Your order has been confirmed.',
                        });
                        // Redirect to order confirmation after a short delay
                        setTimeout(() => {
                            router.visit(`/my-orders/${order.id}`);
                        }, 2000);
                    } else if (event.status === 'failed') {
                        setStatus('failed');
                        setMessage(event.message || 'Payment failed. Please try again.');
                        toast.error('Payment Failed', {
                            description: event.message || 'Payment could not be completed.',
                        });
                    }
                }
            }
        }
    );


    const handleCancelOrder = () => {
        router.post(
            `/my-orders/${order.id}/cancel`,
            {},
            {
                onSuccess: () => {
                    toast.success('Order Cancelled', {
                        description: 'Your order has been cancelled.',
                    });
                    router.visit('/cart');
                },
                onError: () => {
                    toast.error('Error', {
                        description: 'Could not cancel order. Please try again.',
                    });
                },
            }
        );
    };

    return (
        <>
            <Head title="Complete Your Payment" />

            <div className="min-h-screen bg-gray-50 py-12">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">
                            Complete Your Payment
                        </h1>
                        <p className="text-gray-600">
                            Order #{order.order_number}
                        </p>
                    </div>

                    {/* Payment Status Card */}
                    <Card className="mb-6 border-2">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-center mb-6">
                                {status === 'pending' && (
                                    <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center animate-pulse">
                                        <Smartphone className="w-8 h-8 text-yellow-600" />
                                    </div>
                                )}
                                {status === 'completed' && (
                                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                                        <CheckCircle className="w-8 h-8 text-green-600" />
                                    </div>
                                )}
                                {status === 'failed' && (
                                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                                        <AlertCircle className="w-8 h-8 text-red-600" />
                                    </div>
                                )}
                            </div>

                            <div className="text-center">
                                {status === 'pending' && (
                                    <>
                                        <h2 className="text-xl font-semibold text-gray-900 mb-2">
                                            Check Your Phone
                                        </h2>
                                        <p className="text-gray-600 mb-4">
                                            We've sent an M-Pesa STK Push to{' '}
                                            <span className="font-medium">{order.shipping_phone}</span>
                                        </p>
                                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                                            <div className="flex items-center gap-2 justify-center">
                                                <Clock className="w-5 h-5 text-blue-600" />
                                                <span className="text-blue-800 font-medium">
                                                    Waiting for payment confirmation...
                                                </span>
                                            </div>
                                        </div>
                                        <p className="text-sm text-gray-500">
                                            Please enter your M-Pesa PIN on your phone to complete the payment.
                                            This page will update automatically.
                                        </p>
                                    </>
                                )}

                                {status === 'completed' && (
                                    <>
                                        <h2 className="text-xl font-semibold text-green-700 mb-2">
                                            Payment Successful!
                                        </h2>
                                        <p className="text-gray-600 mb-4">{message}</p>
                                        <p className="text-sm text-gray-500">
                                            Redirecting you to your order details...
                                        </p>
                                    </>
                                )}

                                {status === 'failed' && (
                                    <>
                                        <h2 className="text-xl font-semibold text-red-700 mb-2">
                                            Payment Failed
                                        </h2>
                                        <p className="text-gray-600 mb-4">{message}</p>
                                    </>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Order Summary */}
                    <Card className="mb-6">
                        <CardHeader>
                            <CardTitle>Order Summary</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {order.items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center gap-4 pb-4 border-b last:border-0 last:pb-0"
                                    >
                                        {item.product && (
                                            <img
                                                src={
                                                    item.product.featured_image_url ||
                                                    '/images/placeholder.png'
                                                }
                                                alt={item.product.name}
                                                className="w-16 h-16 object-cover rounded"
                                            />
                                        )}
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900">
                                                {item.product_name}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                Qty: {item.quantity} × KShs{' '}
                                                {item.unit_price.toFixed(2)}
                                            </p>
                                        </div>
                                        <p className="font-medium text-gray-900">
                                            KShs {item.total.toFixed(2)}
                                        </p>
                                    </div>
                                ))}

                                <div className="pt-4 border-t">
                                    <div className="flex justify-between items-center">
                                        <span className="text-lg font-semibold text-gray-900">
                                            Total
                                        </span>
                                        <span className="text-xl font-bold text-[#6D182F]">
                                            {order.formatted_total}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-between">
                        {status === 'pending' && (
                            <>
                                <Button
                                    variant="outline"
                                    onClick={handleCancelOrder}
                                    className="w-full sm:w-auto"
                                >
                                    Cancel Order
                                </Button>
                                <Link href="/cart">
                                    <Button variant="outline" className="w-full sm:w-auto">
                                        Back to Cart
                                    </Button>
                                </Link>
                            </>
                        )}

                        {status === 'failed' && (
                            <>
                                <Button
                                    variant="outline"
                                    onClick={handleCancelOrder}
                                    className="w-full sm:w-auto"
                                >
                                    Cancel Order
                                </Button>
                                <Link href="/checkout">
                                    <Button className="w-full sm:w-auto bg-[#6D182F] hover:bg-[#5a1426]">
                                        Try Again
                                    </Button>
                                </Link>
                            </>
                        )}

                        {status === 'completed' && (
                            <Link href={`/my-orders/${order.id}`} className="w-full">
                                <Button className="w-full bg-[#6D182F] hover:bg-[#5a1426]">
                                    View Order Details
                                </Button>
                            </Link>
                        )}
                    </div>

                    {/* Help Text */}
                    <div className="mt-8 text-center text-sm text-gray-500">
                        <p>
                            Didn't receive the prompt?{' '}
                            <Link
                                href="/contact"
                                className="text-[#6D182F] hover:underline"
                            >
                                Contact Support
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
