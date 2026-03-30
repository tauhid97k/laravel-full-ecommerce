<?php

namespace App\Http\Controllers;

use App\Helpers\PaginationHelper;
use App\Models\Category;
use App\Http\Requests\Category\StoreCategoryRequest;
use App\Http\Requests\Category\UpdateCategoryRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    /**
     * Display a listing of categories.
     */
    public function index(Request $request): Response
    {
        $categories = Category::query()
            ->select(['id', 'name', 'slug', 'description', 'meta_description', 'parent_id', 'is_active', 'is_featured', 'created_at'])
            ->with(['parent:id,name,slug', 'media'])
            ->withCount('products')
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->get('search');
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('slug', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('status'), function ($query) use ($request) {
                $query->where('is_active', $request->get('status') === 'active');
            })
            ->when($request->filled('featured'), function ($query) use ($request) {
                $query->where('is_featured', $request->get('featured') === 'true');
            })
            ->ordered()
            ->paginate(PaginationHelper::getPerPage($request->get('per_page'), 10))
            ->withQueryString();

        // Add image URL to each category
        $categories->through(function ($category) {
            $category->image_url = $category->getFirstMediaUrl('image') ?: null;
            return $category;
        });

        return Inertia::render('dashboard/categories/index', [
            'categories' => $categories,
            'filters' => [
                'search' => $request->get('search', ''),
                'status' => $request->get('status', ''),
                'featured' => $request->get('featured', ''),
            ],
        ]);
    }

    /**
     * Show the form for creating a new category.
     */
    public function create(): Response
    {
        $categories = Category::query()
            ->select('id', 'name')
            ->active()
            ->ordered()
            ->get();

        return Inertia::render('dashboard/categories/create', [
            'categories' => $categories,
        ]);
    }

    /**
     * Store a newly created category.
     */
    public function store(StoreCategoryRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        // Generate unique slug
        $slug = Str::slug($validated['name']);
        $originalSlug = $slug;
        $counter = 1;
        while (Category::where('slug', $slug)->exists()) {
            $slug = $originalSlug . '-' . $counter++;
        }

        $category = Category::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'] ?? null,
            'meta_description' => $validated['meta_description'] ?? null,
            'parent_id' => $validated['parent_id'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
            'is_featured' => $validated['is_featured'] ?? false,
            'show_in_under_shop_menu' => $validated['show_in_under_shop_menu'] ?? false,
        ]);

        // Handle image upload
        if ($request->hasFile('image')) {
            $category->addMediaFromRequest('image')
                ->toMediaCollection('image');
        }

        return redirect()
            ->route('categories.index')
            ->with('success', 'Category created successfully.');
    }

    /**
     * Show the form for editing the specified category.
     */
    public function edit(Category $category): Response
    {
        $category->load('media');
        $category->image_url = $category->getFirstMediaUrl('image') ?: null;

        $categories = Category::query()
            ->select('id', 'name')
            ->where('id', '!=', $category->id)
            ->active()
            ->ordered()
            ->get();

        return Inertia::render('dashboard/categories/edit', [
            'category' => $category,
            'categories' => $categories,
        ]);
    }

    /**
     * Update the specified category.
     */
    public function update(UpdateCategoryRequest $request, Category $category): RedirectResponse
    {
        $validated = $request->validated();

        // Generate unique slug if name changed
        if ($validated['name'] !== $category->name) {
            $slug = Str::slug($validated['name']);
            $originalSlug = $slug;
            $counter = 1;
            while (Category::where('slug', $slug)->where('id', '!=', $category->id)->exists()) {
                $slug = $originalSlug . '-' . $counter++;
            }
        } else {
            $slug = $category->slug;
        }

        $category->update([
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'] ?? null,
            'meta_description' => $validated['meta_description'] ?? null,
            'parent_id' => $validated['parent_id'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
            'is_featured' => $validated['is_featured'] ?? false,
            'show_in_under_shop_menu' => $validated['show_in_under_shop_menu'] ?? false,
        ]);

        // Handle image: upload new or remove existing
        if ($request->hasFile('image')) {
            $category->clearMediaCollection('image');
            $category->addMediaFromRequest('image')
                ->toMediaCollection('image');
        } elseif ($validated['remove_image'] ?? false) {
            $category->clearMediaCollection('image');
        }

        return redirect()
            ->route('categories.index')
            ->with('success', 'Category updated successfully.');
    }

    /**
     * Remove the specified category.
     */
    public function destroy(Category $category): RedirectResponse
    {
        // Check if category has products
        if ($category->products()->exists()) {
            return back()->withErrors([
                'delete' => 'This category has products. Please remove or move the products first.',
            ]);
        }

        // Reassign children to parent
        if ($category->children()->exists()) {
            $category->children()->update(['parent_id' => $category->parent_id]);
        }

        $category->clearMediaCollection('image');
        $category->delete();

        return redirect()
            ->route('categories.index')
            ->with('success', 'Category deleted successfully.');
    }
}
