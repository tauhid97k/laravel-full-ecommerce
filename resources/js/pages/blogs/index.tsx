import { Link, router } from '@inertiajs/react';
import { SEOHead } from '@/components/seo-head';
import PublicLayout from '@/layouts/public-layout';
import { BlogCard } from '@/components/blog-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useState, useCallback, useEffect } from 'react';
import { Search, BookOpen, Calendar, User, TrendingUp, Clock, Eye, X } from 'lucide-react';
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

interface Author {
    id: number;
    name: string;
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
    recentBlogs: Blog[];
    mostViewedBlogs: Blog[];
    authors: Author[];
    dateRanges: {
        week: string;
        month: string;
        year: string;
    };
    filters: {
        search: string;
        featured: string;
        author: string;
        date_from: string;
    };
}

export default function BlogsIndex({ blogs, recentBlogs, mostViewedBlogs, authors, dateRanges, filters }: BlogsIndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedAuthor, setSelectedAuthor] = useState(filters.author || '');
    const [selectedDateRange, setSelectedDateRange] = useState(filters.date_from || '');

    const applyFilters = useCallback(() => {
        const params: Record<string, string> = {};
        if (search) params.search = search;
        if (filters.featured === 'true') params.featured = 'true';
        if (selectedAuthor) params.author = selectedAuthor;
        if (selectedDateRange) params.date_from = selectedDateRange;

        router.get('/blogs', params, {
            preserveState: false,
            preserveScroll: true,
        });
    }, [search, selectedAuthor, selectedDateRange, filters.featured]);

    // Update local state when filters change from URL
    useEffect(() => {
        setSearch(filters.search || '');
        setSelectedAuthor(filters.author || '');
        setSelectedDateRange(filters.date_from || '');
    }, [filters.search, filters.author, filters.date_from]);

    const handleSearch = useCallback(() => {
        applyFilters();
    }, [applyFilters]);

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    const clearFilters = () => {
        setSearch('');
        setSelectedAuthor('');
        setSelectedDateRange('');
        router.get('/blogs', {}, { preserveState: false });
    };

    // Convert empty strings to 'all' for Select components
    const authorSelectValue = selectedAuthor || 'all';
    const dateRangeSelectValue = selectedDateRange || 'all';

    const hasActiveFilters = filters.search || filters.featured || filters.author || filters.date_from;

    return (
        <PublicLayout>
            <SEOHead
                title="Wine Blog - Stories & Insights | KenyaCaliforniaWines"
                description="Explore our wine blog for expert insights, tasting notes, pairing guides, and stories from the world of wine. Learn about premium wines at KenyaCaliforniaWines."
                canonical="https://wineshop.test/blogs"
                keywords="wine blog, wine stories, wine insights, wine pairing, wine tasting notes"
            />

            {/* Hero Section */}
            <section className="relative bg-gradient-to-r from-[#6D182F] to-[#A42062] py-12 lg:py-16 overflow-hidden">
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
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                        {/* Main Content Area */}
                        <div className="lg:col-span-3">
                            {/* Search and Filter Bar */}
                            <div className="mb-8">
                                <div className="bg-white rounded-lg border border-gray-200 p-6">
                                    <div className="flex flex-col gap-4">
                                        {/* Search Bar */}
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
                                        </div>

                                        {/* Filters Row */}
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            {/* Author Filter */}
                                            <Select
                                                value={authorSelectValue}
                                                onValueChange={(value) => {
                                                    const newAuthor = value === 'all' ? '' : value;
                                                    setSelectedAuthor(newAuthor);
                                                    const params: Record<string, string> = {};
                                                    if (search) params.search = search;
                                                    if (filters.featured === 'true') params.featured = 'true';
                                                    if (newAuthor) params.author = newAuthor;
                                                    if (selectedDateRange) params.date_from = selectedDateRange;
                                                    router.get('/blogs', params, { preserveState: false, preserveScroll: true });
                                                }}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="All Authors" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All Authors</SelectItem>
                                                    {authors.map((author) => (
                                                        <SelectItem key={author.id} value={author.id.toString()}>
                                                            {author.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>

                                            {/* Date Range Filter */}
                                            <Select
                                                value={dateRangeSelectValue}
                                                onValueChange={(value) => {
                                                    const newDateRange = value === 'all' ? '' : value;
                                                    setSelectedDateRange(newDateRange);
                                                    const params: Record<string, string> = {};
                                                    if (search) params.search = search;
                                                    if (filters.featured === 'true') params.featured = 'true';
                                                    if (selectedAuthor) params.author = selectedAuthor;
                                                    if (newDateRange) params.date_from = newDateRange;
                                                    router.get('/blogs', params, { preserveState: false, preserveScroll: true });
                                                }}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="All Time" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All Time</SelectItem>
                                                    <SelectItem value={dateRanges.week}>Last 7 Days</SelectItem>
                                                    <SelectItem value={dateRanges.month}>Last 30 Days</SelectItem>
                                                    <SelectItem value={dateRanges.year}>Last Year</SelectItem>
                                                </SelectContent>
                                            </Select>

                                            {/* Featured Filter */}
                                            <div className="flex gap-2">
                                                {filters.featured !== 'true' ? (
                                                    <Button
                                                        onClick={() => router.get('/blogs', { ...filters, featured: 'true' }, { preserveState: false })}
                                                        variant="outline"
                                                        className="flex-1"
                                                    >
                                                        Show Featured
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        onClick={() => router.get('/blogs', { ...filters, featured: '' }, { preserveState: false })}
                                                        variant="default"
                                                        className="flex-1 bg-[#6D182F] hover:bg-[#5a1426]"
                                                    >
                                                        Featured Only
                                                    </Button>
                                                )}
                                                {hasActiveFilters && (
                                                    <Button
                                                        onClick={clearFilters}
                                                        variant="outline"
                                                        size="icon"
                                                        title="Clear all filters"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Active Filters */}
                                        {hasActiveFilters && (
                                            <div className="flex items-center gap-2 flex-wrap pt-2 border-t">
                                                <span className="text-sm text-gray-600 font-medium">Active filters:</span>
                                                {filters.search && (
                                                    <span className="text-sm bg-[#6D182F]/10 text-[#6D182F] px-3 py-1 rounded-full flex items-center gap-2">
                                                        Search: "{filters.search}"
                                                    </span>
                                                )}
                                                {filters.featured === 'true' && (
                                                    <span className="text-sm bg-[#6D182F]/10 text-[#6D182F] px-3 py-1 rounded-full">
                                                        Featured Only
                                                    </span>
                                                )}
                                                {filters.author && (
                                                    <span className="text-sm bg-[#6D182F]/10 text-[#6D182F] px-3 py-1 rounded-full">
                                                        Author: {authors.find(a => a.id.toString() === filters.author)?.name}
                                                    </span>
                                                )}
                                                {filters.date_from && (
                                                    <span className="text-sm bg-[#6D182F]/10 text-[#6D182F] px-3 py-1 rounded-full">
                                                        {filters.date_from === dateRanges.week && 'Last 7 Days'}
                                                        {filters.date_from === dateRanges.month && 'Last 30 Days'}
                                                        {filters.date_from === dateRanges.year && 'Last Year'}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Blogs Grid */}
                            {blogs.data.length > 0 ? (
                                <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                        {blogs.data.map((blog) => (
                                            <BlogCard key={blog.id} blog={blog} />
                                        ))}
                                    </div>

                                    {/* Pagination */}
                                    <div className="mt-8">
                                        {blogs.last_page > 1 ? (
                                            <Pagination
                                                links={blogs.links}
                                                from={blogs.from}
                                                to={blogs.to}
                                                total={blogs.total}
                                                perPage={blogs.per_page}
                                                currentPath="/blogs"
                                            />
                                        ) : (
                                            <div className="text-center text-sm text-muted-foreground">
                                                Showing {blogs.from} - {blogs.to} of {blogs.total} blogs
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
                                    <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                                    <h3 className="text-2xl font-bold text-gray-900 mb-2">No blogs found</h3>
                                    <p className="text-gray-600 mb-4">
                                        {hasActiveFilters ? 'Try adjusting your filters.' : 'Check back soon for new content!'}
                                    </p>
                                    {hasActiveFilters && (
                                        <Button onClick={clearFilters} variant="outline">
                                            Clear Filters
                                        </Button>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Sidebar */}
                        <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-8 lg:self-start">
                            {/* Recent Blogs */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-lg">
                                        <Clock className="h-5 w-5 text-[#6D182F]" />
                                        Recent Blogs
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-0">
                                    {recentBlogs.length > 0 ? (
                                        <div className="divide-y divide-gray-100">
                                            {recentBlogs.map((blog) => (
                                                <Link
                                                    key={blog.id}
                                                    href={`/blogs/${blog.slug}`}
                                                    className="block group hover:bg-gray-50 transition-colors"
                                                >
                                                    <div className="p-4">
                                                        {blog.featured_image_url && (
                                                            <div className="relative h-32 w-full mb-3 rounded-lg overflow-hidden">
                                                                <img
                                                                    src={blog.featured_image_url}
                                                                    alt={blog.title}
                                                                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                                />
                                                            </div>
                                                        )}
                                                        <h4 className="font-semibold text-sm text-gray-900 group-hover:text-[#6D182F] line-clamp-2 mb-2">
                                                            {blog.title}
                                                        </h4>
                                                        {blog.excerpt && (
                                                            <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                                                                {blog.excerpt}
                                                            </p>
                                                        )}
                                                        <div className="flex items-center gap-3 text-xs text-gray-500">
                                                            {blog.published_date && (
                                                                <span className="flex items-center gap-1">
                                                                    <Calendar className="h-3 w-3" />
                                                                    {blog.published_date}
                                                                </span>
                                                            )}
                                                            {blog.views_count !== undefined && blog.views_count > 0 && (
                                                                <span className="flex items-center gap-1">
                                                                    <Eye className="h-3 w-3" />
                                                                    {blog.views_count}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500 text-center py-4 px-4">
                                            No recent blogs available
                                        </p>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Most Viewed Blogs */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-lg">
                                        <TrendingUp className="h-5 w-5 text-[#6D182F]" />
                                        Most Viewed
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {mostViewedBlogs.length > 0 ? (
                                        <div className="space-y-4">
                                            {mostViewedBlogs.map((blog, index) => (
                                                <Link
                                                    key={blog.id}
                                                    href={`/blogs/${blog.slug}`}
                                                    className="block group hover:bg-gray-50 p-3 rounded-lg transition-colors"
                                                >
                                                    <div className="flex gap-3">
                                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#6D182F]/10 flex items-center justify-center text-[#6D182F] font-bold text-sm">
                                                            {index + 1}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <h4 className="font-semibold text-sm text-gray-900 group-hover:text-[#6D182F] line-clamp-2 mb-1">
                                                                {blog.title}
                                                            </h4>
                                                            <div className="flex items-center gap-3 text-xs text-gray-500">
                                                                <span className="flex items-center gap-1">
                                                                    <Eye className="h-3 w-3" />
                                                                    {blog.views_count || 0} views
                                                                </span>
                                                                {blog.published_date && (
                                                                    <span className="flex items-center gap-1">
                                                                        <Calendar className="h-3 w-3" />
                                                                        {blog.published_date}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500 text-center py-4">
                                            No popular blogs available
                                        </p>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Quick Stats */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Blog Stats</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-600">Total Blogs</span>
                                            <span className="font-semibold text-[#6D182F]">{blogs.total}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-600">Showing</span>
                                            <span className="font-semibold">{blogs.from} - {blogs.to}</span>
                                        </div>
                                        {filters.featured === 'true' && (
                                            <div className="pt-2 border-t">
                                                <span className="text-xs text-gray-500">Showing featured blogs only</span>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
