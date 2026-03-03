import { router, usePage } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { type GiftCardProduct } from '@/types/models';
import { type SharedData } from '@/types';
import { useState } from 'react';
import { Gift, Heart, Check, Loader2, Mail, User, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { SEOHead } from '@/components/seo-head';
import { Link } from '@inertiajs/react';

interface SEOData {
    title: string;
    description?: string;
    keywords?: string;
    canonical?: string;
    ogImage?: string;
    ogType?: 'website' | 'article' | 'product' | 'event';
}

interface AvailableAmount {
    id: number;
    name: string;
    slug: string;
    amount: number;
    formatted_amount: string;
}

interface Props {
    giftCardProduct: GiftCardProduct;
    availableAmounts: AvailableAmount[];
    seo?: SEOData;
}

export default function GiftCardShow({ giftCardProduct, availableAmounts, seo }: Props) {
    const { auth } = usePage<SharedData>().props;
    const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
    const [isGift, setIsGift] = useState(false);
    const [recipientEmail, setRecipientEmail] = useState('');
    const [giftMessage, setGiftMessage] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [isAdding, setIsAdding] = useState(false);
    const [isAdded, setIsAdded] = useState(false);

    // Image gallery state
    const allImages = [
        giftCardProduct.featured_image_url,
        ...(giftCardProduct.image_urls || [])
    ].filter(Boolean) as string[];
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
    const [isHovering, setIsHovering] = useState(false);

    const selectedProduct = selectedAmount
        ? availableAmounts.find(a => a.id === selectedAmount)
        : null;

    const handlePurchase = async () => {
        if (!selectedAmount || !selectedProduct) {
            toast.error('Please select an amount');
            return;
        }

        if (!auth?.user) {
            toast.error('Please login to purchase gift cards');
            router.visit('/login');
            return;
        }

        if (isGift && !recipientEmail) {
            toast.error('Please enter recipient email');
            return;
        }

        if (isGift && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)) {
            toast.error('Please enter a valid email address');
            return;
        }

        setIsAdding(true);

        try {
            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content');

            const response = await fetch('/gifting/purchase', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken || '',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    gift_card_product_id: selectedAmount,
                    is_gift: isGift,
                    recipient_email: isGift ? recipientEmail : null,
                    gift_message: isGift ? giftMessage : null,
                    quantity: quantity,
                }),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                toast.success(data.message || 'Gift card added to cart!');
                setIsAdded(true);

                // Update cart count in header
                try {
                    const countResponse = await fetch('/cart/count');
                    const countData = await countResponse.json();
                    window.dispatchEvent(new CustomEvent('cart-updated', { detail: { count: countData.count || 0 } }));
                } catch {
                    // Silently fail - cart count will update on next page load
                }

                // Reset form after short delay
                setTimeout(() => {
                    setIsAdded(false);
                }, 3000);
            } else {
                toast.error(data.message || 'Failed to add gift card to cart');
            }
        } catch {
            toast.error('Failed to add gift card to cart. Please try again.');
        } finally {
            setIsAdding(false);
        }
    };

    // Get related gift cards (other amounts)
    const relatedGiftCards = availableAmounts
        .filter(a => a.id !== giftCardProduct.id)
        .slice(0, 4);

    return (
        <PublicLayout>
            <SEOHead
                title={seo?.title || giftCardProduct.name}
                description={seo?.description}
                keywords={seo?.keywords}
                canonical={seo?.canonical}
                ogImage={seo?.ogImage || giftCardProduct.featured_image_url || undefined}
                ogType="product"
            />

            <div className="container mx-auto px-4 py-8">
                {/* Back Link */}
                <Link
                    href="/gifting"
                    className="inline-flex items-center text-[#6D182F] hover:text-[#A42062] mb-6"
                >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Back to Gift Cards
                </Link>

                {/* Product Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                    {/* Gift Card Image Gallery */}
                    <div className="flex flex-col gap-4">
                        {/* Main Image with Zoom */}
                        <div className="flex justify-center items-center p-4">
                            {allImages.length > 0 ? (
                                <div
                                    className="relative overflow-hidden cursor-crosshair max-w-md w-full rounded-2xl"
                                    onMouseEnter={() => setIsHovering(true)}
                                    onMouseLeave={() => setIsHovering(false)}
                                    onMouseMove={(e) => {
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        const x = ((e.clientX - rect.left) / rect.width) * 100;
                                        const y = ((e.clientY - rect.top) / rect.height) * 100;
                                        setZoomPosition({ x, y });
                                    }}
                                >
                                    <img
                                        src={allImages[selectedImageIndex]}
                                        alt={giftCardProduct.name}
                                        className="w-full h-auto max-h-[400px] object-contain transition-transform duration-200"
                                        style={{
                                            transform: isHovering ? 'scale(2)' : 'scale(1)',
                                            transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                                        }}
                                    />
                                </div>
                            ) : (
                                <div className="relative w-full max-w-md aspect-[4/3] bg-gradient-to-br from-[#6D182F] via-[#A42062] to-[#B4BB6B] rounded-2xl shadow-lg overflow-hidden">
                                    <div className="flex flex-col items-center justify-center h-full text-white p-8">
                                        <Gift className="h-20 w-20 mb-4 opacity-80" />
                                        <span className="text-3xl font-bold">
                                            {selectedProduct?.formatted_amount || giftCardProduct.formatted_amount || 'Gift Card'}
                                        </span>
                                        <span className="text-lg opacity-80 mt-2">Gift Card</span>
                                    </div>
                                    {/* Decorative elements */}
                                    <div className="absolute top-4 right-4 w-16 h-16 border-2 border-white/30 rounded-full" />
                                    <div className="absolute bottom-4 left-4 w-8 h-8 border-2 border-white/30 rounded-full" />
                                </div>
                            )}
                        </div>

                        {/* Thumbnail Slider */}
                        {allImages.length > 1 && (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setSelectedImageIndex(prev => prev > 0 ? prev - 1 : allImages.length - 1)}
                                    className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors flex-shrink-0"
                                >
                                    <ChevronLeft className="h-5 w-5 text-gray-600" />
                                </button>
                                <div className="flex gap-2 overflow-x-auto scrollbar-hide py-2 flex-1 justify-center">
                                    {allImages.map((image, index) => (
                                        <button
                                            key={index}
                                            onClick={() => setSelectedImageIndex(index)}
                                            className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                                                selectedImageIndex === index
                                                    ? 'border-[#6D182F] ring-2 ring-[#6D182F]/20'
                                                    : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                        >
                                            <img
                                                src={image}
                                                alt={`${giftCardProduct.name} ${index + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                                <button
                                    onClick={() => setSelectedImageIndex(prev => prev < allImages.length - 1 ? prev + 1 : 0)}
                                    className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors flex-shrink-0"
                                >
                                    <ChevronRight className="h-5 w-5 text-gray-600" />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Gift Card Details & Form */}
                    <div className="space-y-6">
                        {/* Title */}
                        <div>
                            <div className="flex items-center gap-2 text-[#A42062] mb-2">
                                <Gift className="h-5 w-5" />
                                <span className="text-sm font-medium">Gift Card</span>
                            </div>
                            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                                {giftCardProduct.name}
                            </h1>
                            {giftCardProduct.description && (
                                <div
                                    className="text-gray-600 prose prose-sm max-w-none"
                                    dangerouslySetInnerHTML={{ __html: giftCardProduct.description }}
                                />
                            )}
                        </div>

                        {/* Amount Selection */}
                        <div>
                            <Label className="text-base font-semibold text-gray-900 mb-3 block">
                                Select Amount
                            </Label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {availableAmounts.map((amount) => (
                                    <button
                                        key={amount.id}
                                        type="button"
                                        onClick={() => setSelectedAmount(amount.id)}
                                        className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 cursor-pointer transition-all ${
                                            selectedAmount === amount.id
                                                ? 'border-[#6D182F] bg-[#6D182F]/5'
                                                : 'border-gray-200 hover:border-[#A42062]/50'
                                        }`}
                                    >
                                        <span className="text-lg font-bold text-gray-900">
                                            {amount.formatted_amount}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Gift Option */}
                        <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                            <div className="flex items-center gap-3">
                                <input
                                    type="checkbox"
                                    id="is-gift"
                                    checked={isGift}
                                    onChange={(e) => setIsGift(e.target.checked)}
                                    className="w-5 h-5 rounded border-gray-300 text-[#6D182F] focus:ring-[#6D182F]"
                                />
                                <Label htmlFor="is-gift" className="flex items-center gap-2 cursor-pointer">
                                    <Heart className="h-5 w-5 text-[#A42062]" />
                                    <span className="font-medium">Send as a gift</span>
                                </Label>
                            </div>

                            {isGift && (
                                <div className="space-y-4 pt-2">
                                    <div>
                                        <Label htmlFor="recipient-email" className="flex items-center gap-2 mb-2">
                                            <Mail className="h-4 w-4 text-gray-500" />
                                            Recipient's Email *
                                        </Label>
                                        <Input
                                            id="recipient-email"
                                            type="email"
                                            value={recipientEmail}
                                            onChange={(e) => setRecipientEmail(e.target.value)}
                                            placeholder="friend@example.com"
                                            className="focus-visible:ring-[#6D182F]"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="gift-message" className="flex items-center gap-2 mb-2">
                                            <User className="h-4 w-4 text-gray-500" />
                                            Personal Message (Optional)
                                        </Label>
                                        <Textarea
                                            id="gift-message"
                                            value={giftMessage}
                                            onChange={(e) => setGiftMessage(e.target.value)}
                                            placeholder="Write a personal message..."
                                            rows={3}
                                            maxLength={500}
                                            className="focus-visible:ring-[#6D182F]"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">
                                            {giftMessage.length}/500 characters
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Quantity */}
                        <div>
                            <Label className="text-base font-semibold text-gray-900 mb-3 block">
                                Quantity
                            </Label>
                            <div className="flex items-center gap-3">
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    disabled={quantity <= 1}
                                >
                                    -
                                </Button>
                                <span className="w-12 text-center text-lg font-semibold">{quantity}</span>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => setQuantity(Math.min(10, quantity + 1))}
                                    disabled={quantity >= 10}
                                >
                                    +
                                </Button>
                            </div>
                        </div>

                        {/* Total */}
                        <div className="flex items-center justify-between py-4 border-t border-b">
                            <span className="text-lg font-semibold text-gray-900">Total</span>
                            <span className="text-2xl font-bold text-[#6D182F]">
                                {selectedProduct
                                    ? `KShs ${((selectedProduct.amount / 100) * quantity).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                                    : 'Select an amount'
                                }
                            </span>
                        </div>

                        {/* Purchase Button */}
                        <Button
                            onClick={handlePurchase}
                            disabled={isAdding || isAdded || !selectedProduct}
                            className={`w-full h-14 text-lg font-bold rounded-full transition-all ${
                                isAdded
                                    ? 'bg-green-600 hover:bg-green-700 text-white'
                                    : !selectedProduct
                                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        : 'bg-[#FFD89B] hover:bg-[#CA943E] text-[#6D182F]'
                            }`}
                        >
                            {isAdding ? (
                                <>
                                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                                    Adding to Cart...
                                </>
                            ) : isAdded ? (
                                <>
                                    <Check className="h-5 w-5 mr-2" />
                                    Added to Cart!
                                </>
                            ) : (
                                <>
                                    <Gift className="h-5 w-5 mr-2" />
                                    {isGift ? 'Send Gift Card' : 'Add To Cart'}
                                </>
                            )}
                        </Button>

                        {/* View Cart Button */}
                        {isAdded && (
                            <div className="flex gap-3">
                                <Link href="/cart" className="flex-1">
                                    <Button variant="outline" className="w-full border-[#6D182F] text-[#6D182F] hover:bg-[#6D182F]/5 rounded-full">
                                        View Cart
                                    </Button>
                                </Link>
                                <Link href="/checkout" className="flex-1">
                                    <Button className="w-full bg-[#6D182F] hover:bg-[#5a1426] text-white rounded-full">
                                        Checkout
                                    </Button>
                                </Link>
                            </div>
                        )}

                        {/* Info Note */}
                        <p className="text-sm text-gray-500 text-center">
                            {isGift
                                ? 'A claim link will be sent to the recipient\'s email.'
                                : 'The gift card will be added to your account immediately after purchase.'}
                        </p>
                    </div>
                </div>

                {/* Other Available Amounts */}
                {relatedGiftCards.length > 0 && (
                    <div className="mt-16">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">
                            Other Gift Card Amounts
                        </h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {relatedGiftCards.map((gc) => (
                                <Link
                                    key={gc.id}
                                    href={`/gifting/${gc.slug}`}
                                    className="block p-6 bg-gradient-to-br from-[#6D182F]/10 to-[#A42062]/10 rounded-xl text-center hover:shadow-md transition-shadow"
                                >
                                    <Gift className="h-8 w-8 mx-auto text-[#6D182F] mb-2" />
                                    <span className="text-xl font-bold text-gray-900">{gc.formatted_amount}</span>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
