import PublicLayout from '@/layouts/public-layout';
import { SEOHead } from '@/components/seo-head';

export default function About() {
    return (
        <PublicLayout>
            <SEOHead
                title="About Us - KenyaCaliforniaWines"
                description="Discover Kenya's premier destination for premium wines. California Wines by Rose offers curated wine selections, expert guidance, and unforgettable wine experiences since 2010."
                canonical="https://wineshop.test/about"
                keywords="about us, Kenya wines, premium wines, wine shop Kenya, California wines"
            />
            <div className="container mx-auto px-4 py-12">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-4xl font-bold text-gray-900 mb-6">About Us</h1>

                    <div className="prose prose-lg max-w-none">
                        <section className="mb-8">
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Our Story</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                California Wines by Rose is Kenya's premier destination for premium wines and unforgettable wine experiences.
                                Since 2010, we have been curating the world's finest wine selections, bringing exceptional quality and
                                unparalleled service to wine enthusiasts across Kenya.
                            </p>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                Our passion for wine began with a simple mission: to make premium wines accessible to everyone,
                                whether you're a seasoned connoisseur or just beginning your wine journey. We believe that every
                                bottle tells a story, and we're here to help you discover yours.
                            </p>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Our Mission</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                To provide exceptional wines, expert guidance, and memorable experiences that celebrate the art of wine.
                                We are committed to sourcing only the finest selections from renowned vineyards around the world,
                                ensuring that every bottle meets our exacting standards of quality.
                            </p>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">What We Offer</h2>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>Curated selection of premium wines from around the world</li>
                                <li>Expert wine consultation and recommendations</li>
                                <li>Exclusive wine tasting events and experiences</li>
                                <li>Wine lounge for intimate gatherings and celebrations</li>
                                <li>Wholesale options for businesses and events</li>
                                <li>Gift services and custom wine packages</li>
                            </ul>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Visit Us</h2>
                            <p className="text-gray-700 leading-relaxed mb-2">
                                <strong>Location:</strong> Vino Luxe Lounge, Westlands
                            </p>
                            <p className="text-gray-700 leading-relaxed mb-2">
                                <strong>Phone:</strong> +254 700 004499
                            </p>
                            <p className="text-gray-700 leading-relaxed">
                                <strong>Email:</strong> info@californiawineskenya.com
                            </p>
                        </section>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}

