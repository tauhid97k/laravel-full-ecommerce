<?php

namespace App\Http\Controllers;

use App\Http\Requests\Blog\StoreBlogRequest;
use App\Http\Requests\Blog\UpdateBlogRequest;
use App\Models\Blog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class BlogController extends Controller
{
    /**
     * Display a listing of published blogs (public).
     */
    public function index(Request $request): Response
    {
        $blogs = Blog::query()
            ->select([
                'id', 'user_id', 'title', 'slug', 'excerpt', 'featured_image',
                'status', 'is_featured', 'views_count', 'published_at', 'created_at',
            ])
            ->with(['author:id,name'])
            ->published()
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->get('search');
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                      ->orWhere('excerpt', 'like', "%{$search}%")
                      ->orWhere('content', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('featured'), function ($query) {
                $query->featured();
            })
            ->when($request->filled('author'), function ($query) use ($request) {
                $query->where('user_id', $request->get('author'));
            })
            ->when($request->filled('date_from'), function ($query) use ($request) {
                $query->where('published_at', '>=', $request->get('date_from'));
            })
            ->orderBy('published_at', 'desc')
            ->orderBy('created_at', 'desc') // Secondary sort for blogs with same published_at
            ->paginate($request->get('per_page', 12))
            ->withQueryString();

        // Transform blogs with computed attributes
        $blogs->through(function ($blog) {
            $blog->featured_image_url = $blog->featured_image_url;
            $blog->author_name = $blog->author->name ?? 'Unknown';
            $blog->published_date = $blog->published_at ? $blog->published_at->format('M d, Y') : null;
            return $blog;
        });

        // Get current page blog IDs to exclude from sidebar
        $currentPageBlogIds = $blogs->pluck('id')->toArray();
        
        // Get recent blogs for sidebar (last 2-3 months, excluding current page blogs)
        $recentBlogsQuery = Blog::query()
            ->select(['id', 'title', 'slug', 'featured_image', 'published_at', 'views_count'])
            ->published()
            ->where('published_at', '>=', now()->subMonths(3)); // Last 3 months
        
        // Only exclude current page blogs if there are any
        if (!empty($currentPageBlogIds)) {
            $recentBlogsQuery->whereNotIn('id', $currentPageBlogIds);
        }
        
        $recentBlogs = $recentBlogsQuery
            ->orderBy('published_at', 'desc')
            ->limit(5) // Show top 5 from last 3 months
            ->get()
            ->map(function ($blog) {
                $blog->featured_image_url = $blog->featured_image_url;
                $blog->published_date = $blog->published_at ? $blog->published_at->format('M d, Y') : null;
                return $blog;
            });

        // Get most viewed blogs for sidebar (at least 4-5 blogs)
        $mostViewedBlogsQuery = Blog::query()
            ->select(['id', 'title', 'slug', 'featured_image', 'published_at', 'views_count'])
            ->published()
            ->where('views_count', '>', 0); // Only blogs with views
        
        // Only exclude current page blogs if there are any
        if (!empty($currentPageBlogIds)) {
            $mostViewedBlogsQuery->whereNotIn('id', $currentPageBlogIds);
        }
        
        $mostViewedBlogs = $mostViewedBlogsQuery
            ->orderBy('views_count', 'desc')
            ->limit(5) // Show top 5 most viewed
            ->get()
            ->map(function ($blog) {
                $blog->featured_image_url = $blog->featured_image_url;
                $blog->published_date = $blog->published_at ? $blog->published_at->format('M d, Y') : null;
                return $blog;
            });

        // Get all authors for filter
        $authors = \App\Models\User::query()
            ->whereHas('blogs', function ($query) {
                $query->published();
            })
            ->select('id', 'name')
            ->orderBy('name')
            ->get();

        // Get date ranges for filter (last 7 days, last 30 days, last year)
        $dateRanges = [
            'week' => now()->subWeek()->format('Y-m-d'),
            'month' => now()->subMonth()->format('Y-m-d'),
            'year' => now()->subYear()->format('Y-m-d'),
        ];

        return Inertia::render('blogs/index', [
            'blogs' => $blogs,
            'recentBlogs' => $recentBlogs,
            'mostViewedBlogs' => $mostViewedBlogs,
            'authors' => $authors,
            'dateRanges' => $dateRanges,
            'filters' => [
                'search' => $request->get('search', ''),
                'featured' => $request->get('featured', ''),
                'author' => $request->get('author', ''),
                'date_from' => $request->get('date_from', ''),
            ],
        ]);
    }

    /**
     * Display the specified blog (public).
     */
    public function show(Blog $blog): Response
    {
        // Only show published blogs
        if (!$blog->isPublished()) {
            abort(404);
        }

        // Increment views
        $blog->incrementViews();

        $blog->load(['author:id,name,email']);

        $blog->featured_image_url = $blog->featured_image_url;
        $blog->author_name = $blog->author->name ?? 'Unknown';
        $blog->published_date = $blog->published_at ? $blog->published_at->format('F d, Y') : null;
        $blog->published_time = $blog->published_at ? $blog->published_at->format('g:i A') : null;

        // Get related blogs (same author, exclude current)
        $relatedBlogs = Blog::query()
            ->select(['id', 'title', 'slug', 'excerpt', 'featured_image', 'published_at'])
            ->published()
            ->where('user_id', $blog->user_id)
            ->where('id', '!=', $blog->id)
            ->orderBy('published_at', 'desc')
            ->limit(3)
            ->get()
            ->map(function ($relatedBlog) {
                $relatedBlog->featured_image_url = $relatedBlog->featured_image_url;
                $relatedBlog->published_date = $relatedBlog->published_at ? $relatedBlog->published_at->format('M d, Y') : null;
                return $relatedBlog;
            });

        return Inertia::render('blogs/show', [
            'blog' => $blog,
            'relatedBlogs' => $relatedBlogs,
        ]);
    }

    /**
     * Display a listing of blogs for dashboard.
     */
    public function dashboardIndex(Request $request): Response
    {
        $user = $request->user();
        $user->load('roles');

        // Check if user is admin/manager - they can see all blogs
        // Regular users only see their own blogs
        $isAdmin = $user->hasAnyRole(['SUPER', 'ADMIN', 'MANAGER']);

        $blogs = Blog::query()
            ->select([
                'id', 'user_id', 'title', 'slug', 'excerpt', 'featured_image',
                'status', 'is_featured', 'views_count', 'published_at', 'created_at',
            ])
            ->with(['author:id,name'])
            ->when(!$isAdmin, function ($query) use ($user) {
                // Regular users only see their own blogs
                $query->where('user_id', $user->id);
            })
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->get('search');
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                      ->orWhere('excerpt', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('status'), function ($query) use ($request) {
                $query->where('status', $request->get('status'));
            })
            ->when($request->filled('author'), function ($query) use ($request) {
                // Filter by author (for admins)
                $query->where('user_id', $request->get('author'));
            })
            ->latest()
            ->paginate($request->get('per_page', 10))
            ->withQueryString();

        // Transform blogs
        $blogs->through(function ($blog) {
            $blog->featured_image_url = $blog->featured_image_url;
            $blog->published_date = $blog->published_at ? $blog->published_at->format('M d, Y') : null;
            $blog->author_name = $blog->author->name ?? 'Unknown';
            return $blog;
        });

        // Get all authors for filter (if admin)
        $authors = null;
        if ($isAdmin) {
            $authors = \App\Models\User::query()
                ->whereHas('blogs')
                ->select('id', 'name')
                ->orderBy('name')
                ->get();
        }

        return Inertia::render('dashboard/blogs/index', [
            'blogs' => $blogs,
            'authors' => $authors,
            'isAdmin' => $isAdmin,
            'filters' => [
                'search' => $request->get('search', ''),
                'status' => $request->get('status', ''),
                'author' => $request->get('author', ''),
            ],
        ]);
    }

    /**
     * Show the form for creating a new blog.
     */
    public function create(): Response
    {
        return Inertia::render('dashboard/blogs/create');
    }

    /**
     * Store a newly created blog.
     */
    public function store(StoreBlogRequest $request): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        // Handle featured image upload
        $featuredImagePath = null;
        if ($request->hasFile('featured_image')) {
            $featuredImagePath = $request->file('featured_image')->store('blogs/featured', 'public');
        }

        // Handle published_at
        $publishedAt = null;
        if ($validated['status'] === 'published') {
            if (isset($validated['published_at']) && !empty($validated['published_at'])) {
                // Parse the datetime-local value (format: Y-m-d\TH:i)
                $publishedAt = \Carbon\Carbon::parse($validated['published_at']);
                // If published_at is in the future, allow scheduling
                // If it's in the past, set to now() to ensure it shows immediately
                if ($publishedAt->isPast()) {
                    $publishedAt = now();
                }
            } else {
                // Default to current date and time if not provided (immediate publishing)
                $publishedAt = now();
            }
        }

        $blog = Blog::create([
            'user_id' => $user->id,
            'title' => $validated['title'],
            'slug' => $validated['slug'] ?? \Illuminate\Support\Str::slug($validated['title']),
            'excerpt' => $validated['excerpt'] ?? null,
            'content' => $validated['content'],
            'featured_image' => $featuredImagePath,
            'status' => $validated['status'],
            'is_featured' => $validated['is_featured'] ?? false,
            'published_at' => $publishedAt,
            'meta_title' => $validated['meta_title'] ?? null,
            'meta_description' => $validated['meta_description'] ?? null,
            'meta_keywords' => $validated['meta_keywords'] ?? null,
        ]);

        return redirect()->route('dashboard.blogs.index')
            ->with('success', 'Blog created successfully.');
    }

    /**
     * Show the form for editing the specified blog.
     */
    public function edit(Blog $blog): Response
    {
        $user = request()->user();

        // Check if user owns this blog
        if ($blog->user_id !== $user->id) {
            abort(403);
        }

        $blog->featured_image_url = $blog->featured_image_url;
        $blog->published_at = $blog->published_at ? $blog->published_at->format('Y-m-d\TH:i') : null;

        return Inertia::render('dashboard/blogs/edit', [
            'blog' => $blog,
        ]);
    }

    /**
     * Update the specified blog.
     */
    public function update(UpdateBlogRequest $request, Blog $blog): RedirectResponse
    {
        $user = $request->user();

        // Check if user owns this blog
        if ($blog->user_id !== $user->id) {
            abort(403);
        }

        $validated = $request->validated();

        // Handle featured image upload
        if ($request->hasFile('featured_image')) {
            // Delete old image if exists
            if ($blog->featured_image) {
                Storage::disk('public')->delete($blog->featured_image);
            }
            $validated['featured_image'] = $request->file('featured_image')->store('blogs/featured', 'public');
        } else {
            // Keep existing image if not uploading new one
            unset($validated['featured_image']);
        }

        // Handle published_at
        if ($validated['status'] === 'published') {
            if (isset($validated['published_at']) && !empty($validated['published_at'])) {
                // Parse the datetime-local value (format: Y-m-d\TH:i)
                $publishedAt = \Carbon\Carbon::parse($validated['published_at']);
                // If published_at is in the past, set to now() to ensure it shows immediately
                // If it's in the future, allow scheduling
                if ($publishedAt->isPast()) {
                    $publishedAt = now();
                }
                $validated['published_at'] = $publishedAt;
            } else {
                // Keep existing published_at or set to now if not set (immediate publishing)
                $validated['published_at'] = $blog->published_at ?? now();
            }
        } else {
            // Clear published_at if status is not published
            $validated['published_at'] = null;
        }

        $blog->update($validated);

        return redirect()->route('dashboard.blogs.index')
            ->with('success', 'Blog updated successfully.');
    }

    /**
     * Remove the specified blog.
     */
    public function destroy(Blog $blog): RedirectResponse
    {
        $user = request()->user();

        // Check if user owns this blog
        if ($blog->user_id !== $user->id) {
            abort(403);
        }

        // Delete featured image if exists
        if ($blog->featured_image) {
            Storage::disk('public')->delete($blog->featured_image);
        }

        $blog->delete();

        return redirect()->route('dashboard.blogs.index')
            ->with('success', 'Blog deleted successfully.');
    }
}
