import { Card } from '@/components/ui/card';
import { Link } from '@inertiajs/react';
import { Calendar, User, Eye } from 'lucide-react';
import { NoImage } from '@/components/ui/no-image';

interface Blog {
    id: number;
    title: string;
    slug: string;
    excerpt?: string;
    featured_image?: string;
    featured_image_url?: string;
    author_name?: string;
    published_date?: string;
    views_count?: number;
    is_featured?: boolean;
}

interface BlogCardProps {
    blog: Blog;
}

export function BlogCard({ blog }: BlogCardProps) {
    const imageUrl = blog.featured_image_url || blog.featured_image;

    return (
        <Card className="group overflow-hidden bg-white border border-gray-200 hover:shadow-lg transition-all duration-300">
            <Link href={`/blogs/${blog.slug}`} className="block">
                {/* Featured Image */}
                <div className="relative h-64 w-full overflow-hidden bg-gray-100">
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={blog.title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#6D182F] to-[#A42062]">
                            <NoImage className="h-24 w-24 text-white/50" />
                        </div>
                    )}
                    {blog.is_featured && (
                        <div className="absolute top-3 right-3">
                            <span className="bg-[#6D182F] text-white text-xs font-semibold px-3 py-1 rounded-full">
                                Featured
                            </span>
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                    {/* Title */}
                    <h3 className="text-xl font-bold text-gray-900 line-clamp-2 group-hover:text-[#6D182F] transition-colors">
                        {blog.title}
                    </h3>

                    {/* Excerpt */}
                    {blog.excerpt && (
                        <p className="text-gray-600 text-sm line-clamp-3">
                            {blog.excerpt}
                        </p>
                    )}

                    {/* Meta Information */}
                    <div className="flex items-center justify-between text-sm text-gray-500 pt-2 border-t border-gray-100">
                        <div className="flex items-center gap-4">
                            {blog.author_name && (
                                <div className="flex items-center gap-1.5">
                                    <User className="h-4 w-4" />
                                    <span>{blog.author_name}</span>
                                </div>
                            )}
                            {blog.published_date && (
                                <div className="flex items-center gap-1.5">
                                    <Calendar className="h-4 w-4" />
                                    <span>{blog.published_date}</span>
                                </div>
                            )}
                        </div>
                        {blog.views_count !== undefined && (
                            <div className="flex items-center gap-1.5">
                                <Eye className="h-4 w-4" />
                                <span>{blog.views_count}</span>
                            </div>
                        )}
                    </div>
                </div>
            </Link>
        </Card>
    );
}

