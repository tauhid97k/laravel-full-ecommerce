import { MapPin } from 'lucide-react';

export function VisitOurShopsSection() {
    return (
        <section className="py-16 md:py-24 bg-white">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Wine Shop Card */}
                    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                        <div className="p-6">
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                Visit Our Wine Shop
                            </h3>
                            <p className="text-gray-600 mb-6">
                                Shop premium wines, delivered straight to your door.
                            </p>

                            {/* Image */}
                            <div className="mb-6 rounded-lg overflow-hidden">
                                <img
                                    src="/images/wine-shop.jpg"
                                    alt="Wine Shop"
                                    className="w-full h-[250px] object-cover"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=600&h=250&fit=crop';
                                    }}
                                />
                            </div>

                            {/* Map Placeholder */}
                            <div className="bg-gray-100 rounded-lg p-4 mb-4">
                                <div className="flex items-center gap-2 mb-3">
                                    <MapPin className="h-5 w-5 text-[#6D182F]" />
                                    <span className="font-semibold text-gray-900">Location</span>
                                </div>
                                <div className="bg-white rounded p-3 h-[200px] flex items-center justify-center border border-gray-200">
                                    <div className="text-center">
                                        <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                                        <p className="text-sm text-gray-600">
                                            KENRAIL Towers, Westlands
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            Nairobi, Kenya
                                        </p>
                                        <p className="text-sm text-gray-500 mt-2">
                                            Open: 10AM - 7PM
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Liquor Shop Card */}
                    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                        <div className="p-6">
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                Visit Our Liquor Shop
                            </h3>
                            <p className="text-gray-600 mb-6">
                                Explore top-shelf liquors and timeless classics - all in one place.
                            </p>

                            {/* Image */}
                            <div className="mb-6 rounded-lg overflow-hidden">
                                <img
                                    src="/images/liquor-shop.jpg"
                                    alt="Liquor Shop"
                                    className="w-full h-[250px] object-cover"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=600&h=250&fit=crop';
                                    }}
                                />
                            </div>

                            {/* Map Placeholder */}
                            <div className="bg-gray-100 rounded-lg p-4 mb-4">
                                <div className="flex items-center gap-2 mb-3">
                                    <MapPin className="h-5 w-5 text-[#6D182F]" />
                                    <span className="font-semibold text-gray-900">Location</span>
                                </div>
                                <div className="bg-white rounded p-3 h-[200px] flex items-center justify-center border border-gray-200">
                                    <div className="text-center">
                                        <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                                        <p className="text-sm text-gray-600">
                                            KENRAIL Towers, Westlands
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            Nairobi, Kenya
                                        </p>
                                        <p className="text-sm text-gray-500 mt-2">
                                            Open: 10AM - 7PM
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

