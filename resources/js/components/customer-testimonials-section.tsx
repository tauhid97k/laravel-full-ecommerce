import { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Testimonial {
    id: number;
    text: string;
    name: string;
    location: string;
    avatar?: string;
    rating: number;
}

const testimonials: Testimonial[] = [
    {
        id: 1,
        text: "I've never experienced such a smooth and personalized service before. The wine lounge ambience, the staff, and the selection — everything felt world-class. Definitely my go-to for fine wines in Kenya.",
        name: 'Sarah',
        location: 'Nairobi, Kenya',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
        rating: 5,
    },
    {
        id: 2,
        text: 'The wines are truly premium and perfectly curated. Delivery was fast, and the packaging looked so elegant — it felt like unboxing a gift. Highly recommended!',
        name: 'David',
        location: 'Nairobi, Kenya',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
        rating: 5,
    },
    {
        id: 3,
        text: 'Outstanding selection of wines from California. The team helped me find the perfect bottle for a special occasion. The wine lounge experience is unmatched in Nairobi.',
        name: 'James',
        location: 'Nairobi, Kenya',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
        rating: 5,
    },
    {
        id: 4,
        text: 'As a wine enthusiast, I appreciate the quality and variety. The online ordering process is seamless, and the delivery service is prompt. California Wines by Rose has become my trusted wine supplier.',
        name: 'Mary',
        location: 'Nairobi, Kenya',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
        rating: 5,
    },
];

function StarRating({ rating }: { rating: number }) {
    return (
        <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
                <Star
                    key={i}
                    className={`h-4 w-4 ${
                        i < rating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                    }`}
                />
            ))}
        </div>
    );
}

export function CustomerTestimonialsSection() {
    const [currentIndex, setCurrentIndex] = useState(0);
    const scrollRef = useRef<HTMLDivElement>(null);

    const scrollTo = (index: number) => {
        if (!scrollRef.current) return;
        const cardWidth = scrollRef.current.offsetWidth;
        scrollRef.current.scrollTo({
            left: index * cardWidth,
            behavior: 'smooth',
        });
        setCurrentIndex(index);
    };

    const scrollNext = () => {
        const nextIndex = (currentIndex + 1) % testimonials.length;
        scrollTo(nextIndex);
    };

    const scrollPrev = () => {
        const prevIndex = (currentIndex - 1 + testimonials.length) % testimonials.length;
        scrollTo(prevIndex);
    };

    return (
        <section className="py-16 md:py-24 bg-gray-50">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="text-center mb-12">
                    <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                        Loved by Our Customers
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Every bottle shared, every moment remembered - here's what they say about us.
                    </p>
                </div>

                {/* Testimonials Carousel */}
                <div className="relative">
                    {/* Navigation Buttons */}
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={scrollPrev}
                        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 -translate-x-6 hidden md:flex"
                    >
                        <ChevronLeft className="h-6 w-6 text-gray-600" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={scrollNext}
                        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 translate-x-6 hidden md:flex"
                    >
                        <ChevronRight className="h-6 w-6 text-[#6D182F]" />
                    </Button>

                    {/* Testimonials Container */}
                    <div
                        ref={scrollRef}
                        className="flex gap-6 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
                        style={{
                            scrollbarWidth: 'none',
                            msOverflowStyle: 'none',
                        }}
                    >
                        {testimonials.map((testimonial) => (
                            <div
                                key={testimonial.id}
                                className="flex-shrink-0 w-full md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] bg-white rounded-lg p-8 shadow-md"
                            >
                                <p className="text-gray-700 leading-relaxed mb-6 min-h-[120px]">
                                    "{testimonial.text}"
                                </p>
                                
                                <div className="flex items-center gap-4">
                                    <img
                                        src={testimonial.avatar}
                                        alt={testimonial.name}
                                        className="w-12 h-12 rounded-full object-cover"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = 'https://ui-avatars.com/api/?name=' + testimonial.name + '&background=6D182F&color=fff';
                                        }}
                                    />
                                    <div className="flex-1">
                                        <p className="font-semibold text-gray-900">
                                            {testimonial.name}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {testimonial.location}
                                        </p>
                                    </div>
                                    <StarRating rating={testimonial.rating} />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Mobile Navigation Dots */}
                    <div className="flex justify-center gap-2 mt-6 md:hidden">
                        {testimonials.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => scrollTo(index)}
                                className={`h-2 rounded-full transition-all ${
                                    index === currentIndex
                                        ? 'w-8 bg-[#6D182F]'
                                        : 'w-2 bg-gray-300'
                                }`}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

