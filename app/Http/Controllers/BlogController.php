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
            ->orderBy('published_at', 'desc')
            ->paginate($request->get('per_page', 12))
            ->withQueryString();

        // Transform blogs with computed attributes
        $blogs->through(function ($blog) {
            $blog->featured_image_url = $blog->featured_image_url;
            $blog->author_name = $blog->author->name ?? 'Unknown';
            $blog->published_date = $blog->published_at ? $blog->published_at->format('M d, Y') : null;
            return $blog;
        });

        return Inertia::render('blogs/index', [
            'blogs' => $blogs,
            'filters' => [
                'search' => $request->get('search', ''),
                'featured' => $request->get('featured', ''),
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

        $blogs = Blog::query()
            ->select([
                'id', 'title', 'slug', 'excerpt', 'featured_image',
                'status', 'is_featured', 'views_count', 'published_at', 'created_at',
            ])
            ->where('user_id', $user->id)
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
            ->latest()
            ->paginate($request->get('per_page', 10))
            ->withQueryString();

        // Transform blogs
        $blogs->through(function ($blog) {
            $blog->featured_image_url = $blog->featured_image_url;
            $blog->published_date = $blog->published_at ? $blog->published_at->format('M d, Y') : null;
            return $blog;
        });

        return Inertia::render('dashboard/blogs/index', [
            'blogs' => $blogs,
            'filters' => [
                'search' => $request->get('search', ''),
                'status' => $request->get('status', ''),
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
            } else {
                // Default to current date and time if not provided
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
                $validated['published_at'] = \Carbon\Carbon::parse($validated['published_at']);
            } else {
                // Keep existing published_at or set to now if not set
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
