
export function VisitOurShopsSection() {
    return (
        <section className="pb-8 md:pb-12 lg:pb-16 xl:pb-24">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 gap-6 md:gap-8 md:grid-cols-2">
                    {/* Wine Shop Card */}
                    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg transition-shadow hover:shadow-xl">
                        {/* Image */}
                        <div className="relative overflow-hidden">
                            <img
                                src="/images/cta-01.png"
                                alt="Wine Shop"
                                className="h-[200px] md:h-[250px] w-full object-cover"
                            />
                            <div className="absolute top-1/2 left-4 md:left-8 lg:left-12 -translate-y-1/2">
                                <h3 className="mb-1 md:mb-2 text-lg md:text-xl lg:text-2xl font-bold text-gray-900">
                                    Visit Our
                                </h3>
                                <h2 className="mb-2 md:mb-3 text-2xl md:text-3xl lg:text-4xl font-bold text-primary">
                                    Wine Shop
                                </h2>
                                <p className="mb-4 md:mb-6 text-sm md:text-base text-gray-600 max-w-[200px] md:max-w-[260px]">
                                    Shop premium wines, delivered straight to
                                    your door.
                                </p>
                            </div>
                        </div>
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d7976.99655167848!2d36.80028179019715!3d-1.265020618632033!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1sKENRAIL%20Towers%2C%20Mezzanine%203%20Westlands%20(Next%20to%209West)%20Nairobi%2C%20Kenya!5e0!3m2!1sen!2sbd!4v1767356147761!5m2!1sen!2sbd"
                            width="100%"
                            height="200"
                            className="md:h-[250px]"
                            style={{ border: 0 }}
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        ></iframe>
                    </div>

                    {/* Liquor Shop Card */}
                    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg transition-shadow hover:shadow-xl">
                        {/* Image */}
                        <div className="relative overflow-hidden">
                            <img
                                src="/images/cta-01.png"
                                alt="Wine Shop"
                                className="h-[200px] md:h-[250px] w-full object-cover"
                            />
                            <div className="absolute top-1/2 left-4 md:left-8 lg:left-12 -translate-y-1/2">
                                <h3 className="mb-1 md:mb-2 text-lg md:text-xl lg:text-2xl font-bold text-gray-900">
                                    Visit Our
                                </h3>
                                <h2 className="mb-2 md:mb-3 text-2xl md:text-3xl lg:text-4xl font-bold text-primary">
                                    Liquor Shop
                                </h2>
                                <p className="mb-4 md:mb-6 text-sm md:text-base text-gray-600 max-w-[200px] md:max-w-[260px]">
                                    Shop premium wines, delivered straight to
                                    your door.
                                </p>
                            </div>
                        </div>
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d7976.99655167848!2d36.80028179019715!3d-1.265020618632033!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1sKENRAIL%20Towers%2C%20Mezzanine%203%20Westlands%20(Next%20to%209West)%20Nairobi%2C%20Kenya!5e0!3m2!1sen!2sbd!4v1767356147761!5m2!1sen!2sbd"
                            width="100%"
                            height="200"
                            className="md:h-[250px]"
                            style={{ border: 0 }}
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        ></iframe>
                    </div>
                </div>
            </div>
        </section>
    );
}
