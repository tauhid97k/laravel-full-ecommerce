import { Head, Link, router } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';
import { BlogCard } from '@/components/blog-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState, useCallback } from 'react';
import { Search, BookOpen } from 'lucide-react';
import Pagination from '@/components/ui/pagination';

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

interface BlogsIndexProps {
    blogs: {
        data: Blog[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
        links: Array<{
            url: string | null;
            label: string;
            active: boolean;
        }>;
    };
    filters: {
        search: string;
        featured: string;
    };
}

export default function BlogsIndex({ blogs, filters }: BlogsIndexProps) {
    const [search, setSearch] = useState(filters.search || '');

    const handleSearch = useCallback(() => {
        router.get('/blogs', { search: search || undefined }, {
            preserveState: false,
            preserveScroll: true,
        });
    }, [search]);

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    return (
        <PublicLayout>
            <Head title="Blog - Wine Stories & Insights" />
            
            {/* Hero Section */}
            <section className="relative bg-gradient-to-r from-[#6D182F] to-[#A42062] py-16 lg:py-24 overflow-hidden">
                <div className="container mx-auto px-4 relative z-10">
                    <div className="max-w-3xl mx-auto text-center">
                        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
                            <BookOpen className="h-5 w-5 text-white" />
                            <span className="text-white font-medium">Wine Blog</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
                            Wine Stories & Insights
                        </h1>
                        <p className="text-xl text-white/90 mb-8">
                            Discover the world of wine through our expert guides, tasting notes, and stories
                        </p>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <section className="py-12 lg:py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    {/* Search Bar */}
                    <div className="max-w-2xl mx-auto mb-12">
                        <div className="relative">
                            <Input
                                type="text"
                                placeholder="Search blogs..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyPress={handleKeyPress}
                                className="pl-12 pr-4 py-6 text-lg"
                            />
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Button
                                onClick={handleSearch}
                                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-[#6D182F] hover:bg-[#5a1426]"
                            >
                                Search
                            </Button>
                        </div>
                    </div>

                    {/* Blogs Grid */}
                    {blogs.data.length > 0 ? (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                                {blogs.data.map((blog) => (
                                    <BlogCard key={blog.id} blog={blog} />
                                ))}
                            </div>

                            {/* Pagination */}
                            {blogs.last_page > 1 && (
                                <Pagination
                                    links={blogs.links}
                                    from={blogs.from}
                                    to={blogs.to}
                                    total={blogs.total}
                                    perPage={blogs.per_page}
                                    currentPath="/blogs"
                                />
                            )}
                        </>
                    ) : (
                        <div className="text-center py-16">
                            <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">No blogs found</h3>
                            <p className="text-gray-600">
                                {search ? 'Try adjusting your search terms.' : 'Check back soon for new content!'}
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}

