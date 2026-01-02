import { useRef } from 'react';
import { Star } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

interface Testimonial {
    id: number;
    text: string;
    name: string;
    location: string;
    avatar?: string;
    rating: number;
}

interface CustomerTestimonialsSectionProps {
    testimonials?: Testimonial[];
}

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

export function CustomerTestimonialsSection({ testimonials = [] }: CustomerTestimonialsSectionProps) {
    const swiperRef = useRef<SwiperType | null>(null);

    if (!testimonials || testimonials.length === 0) {
        return null;
    }

    return (
        <section className="py-16 md:py-24">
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

                {/* Swiper Carousel */}
                <div className="relative">
                    <Swiper
                        onSwiper={(swiper) => {
                            swiperRef.current = swiper;
                        }}
                        modules={[Navigation, Pagination]}
                        navigation={{
                            nextEl: '.swiper-button-next-testimonial',
                            prevEl: '.swiper-button-prev-testimonial',
                        }}
                        pagination={{
                            clickable: true,
                            el: '.swiper-pagination-testimonial',
                        }}
                        spaceBetween={24}
                        slidesPerView={1}
                        breakpoints={{
                            768: {
                                slidesPerView: 2,
                            },
                            1024: {
                                slidesPerView: 3,
                            },
                        }}
                        className="!pb-12"
                    >
                        {testimonials.map((testimonial) => (
                            <SwiperSlide key={testimonial.id}>
                                <div className="bg-white rounded-lg p-8 shadow-md h-full">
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
                            </SwiperSlide>
                        ))}
                    </Swiper>

                    {/* Custom Navigation Buttons */}
                    <button
                        onClick={() => swiperRef.current?.slidePrev()}
                        className="swiper-button-prev-testimonial absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 -translate-x-6 hidden md:flex items-center justify-center cursor-pointer"
                        aria-label="Previous"
                    >
                        <svg
                            className="h-6 w-6 text-gray-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 19l-7-7 7-7"
                            />
                        </svg>
                    </button>
                    <button
                        onClick={() => swiperRef.current?.slideNext()}
                        className="swiper-button-next-testimonial absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white shadow-lg border border-gray-200 rounded-full h-12 w-12 translate-x-6 hidden md:flex items-center justify-center cursor-pointer"
                        aria-label="Next"
                    >
                        <svg
                            className="h-6 w-6 text-[#6D182F]"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5l7 7-7 7"
                            />
                        </svg>
                    </button>

                    {/* Pagination Dots */}
                    <div className="swiper-pagination-testimonial flex justify-center gap-2 mt-6 md:hidden"></div>
                </div>
            </div>
        </section>
    );
}
