import { Link } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { BlogCard } from '@/components/blog-card';
import { Button } from '@/components/ui/button';
import { Calendar, User, Eye, ArrowLeft, Share2 } from 'lucide-react';
import { NoImage } from '@/components/ui/no-image';
import { SEOHead } from '@/components/seo-head';

interface Blog {
    id: number;
    title: string;
    slug: string;
    excerpt?: string;
    content: string;
    featured_image?: string;
    featured_image_url?: string;
    author_name?: string;
    published_date?: string;
    published_time?: string;
    views_count?: number;
    meta_title?: string;
    meta_description?: string;
}

interface RelatedBlog {
    id: number;
    title: string;
    slug: string;
    excerpt?: string;
    featured_image?: string;
    featured_image_url?: string;
    published_date?: string;
}

interface SEOData {
    title: string;
    description?: string;
    keywords?: string;
    canonical?: string;
    ogImage?: string;
    ogType?: 'website' | 'article' | 'product' | 'event';
    author?: string;
    publishedTime?: string;
}

interface BlogShowProps {
    blog: Blog;
    relatedBlogs: RelatedBlog[];
    seo?: SEOData;
}

export default function BlogShow({ blog, relatedBlogs, seo }: BlogShowProps) {
    const imageUrl = blog.featured_image_url || blog.featured_image;

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: blog.title,
                text: blog.excerpt || '',
                url: window.location.href,
            });
        } else {
            // Fallback: copy to clipboard
            navigator.clipboard.writeText(window.location.href);
            alert('Link copied to clipboard!');
        }
    };

    return (
        <PublicLayout>
            <SEOHead
                title={seo?.title || blog.meta_title || blog.title}
                description={seo?.description || blog.meta_description || blog.excerpt}
                keywords={seo?.keywords}
                canonical={seo?.canonical}
                ogImage={seo?.ogImage || blog.featured_image_url}
                ogType="article"
                author={seo?.author}
                publishedTime={seo?.publishedTime}
            />

            {/* Hero Section with Featured Image */}
            <section className="relative bg-gradient-to-r from-[#6D182F] to-[#A42062] py-8 lg:py-12">
                <div className="container mx-auto px-4">
                    <Button
                        asChild
                        variant="ghost"
                        className="mb-6 text-white hover:bg-white/20"
                    >
                        <Link href="/blogs">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Blogs
                        </Link>
                    </Button>
                </div>
            </section>

            {/* Main Content */}
            <article className="py-12 lg:py-16 bg-white">
                <div className="container mx-auto px-4 max-w-4xl">
                    {/* Featured Image */}
                    {imageUrl && (
                        <div className="mb-8 rounded-lg overflow-hidden">
                            <img
                                src={imageUrl}
                                alt={blog.title}
                                className="w-full h-[400px] object-cover"
                            />
                        </div>
                    )}

                    {/* Article Header */}
                    <header className="mb-8">
                        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                            {blog.title}
                        </h1>

                        {/* Meta Information */}
                        <div className="flex flex-wrap items-center gap-6 text-gray-600 mb-6 pb-6 border-b border-gray-200">
                            {blog.author_name && (
                                <div className="flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    <span className="font-medium">{blog.author_name}</span>
                                </div>
                            )}
                            {blog.published_date && (
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-5 w-5" />
                                    <span>{blog.published_date}</span>
                                    {blog.published_time && (
                                        <span className="text-gray-400">• {blog.published_time}</span>
                                    )}
                                </div>
                            )}
                            {blog.views_count !== undefined && (
                                <div className="flex items-center gap-2">
                                    <Eye className="h-5 w-5" />
                                    <span>{blog.views_count} views</span>
                                </div>
                            )}
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleShare}
                                className="ml-auto"
                            >
                                <Share2 className="h-4 w-4 mr-2" />
                                Share
                            </Button>
                        </div>

                        {/* Excerpt */}
                        {blog.excerpt && (
                            <p className="text-xl text-gray-700 leading-relaxed italic">
                                {blog.excerpt}
                            </p>
                        )}
                    </header>

                    {/* Article Content */}
                    <div
                        className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-p:leading-relaxed prose-a:text-[#6D182F] prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-900 prose-img:rounded-lg prose-img:shadow-lg"
                        dangerouslySetInnerHTML={{ __html: blog.content }}
                    />
                </div>
            </article>

            {/* Related Blogs */}
            {relatedBlogs.length > 0 && (
                <section className="py-12 lg:py-16 bg-gray-50">
                    <div className="container mx-auto px-4">
                        <h2 className="text-3xl font-bold text-gray-900 mb-8">Related Stories</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {relatedBlogs.map((relatedBlog) => (
                                <BlogCard key={relatedBlog.id} blog={relatedBlog} />
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}

