<?php

namespace App\Http\Controllers;

use App\Models\Region;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class RegionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $regions = Region::query()
            ->withCount('products')
            ->ordered()
            ->get()
            ->map(function ($region) {
                return [
                    'id' => $region->id,
                    'name' => $region->name,
                    'slug' => $region->slug,
                    'description' => $region->description,
                    'is_active' => $region->is_active,
                    'sort_order' => $region->sort_order,
                    'products_count' => $region->products_count,
                    'created_at' => $region->created_at->format('Y-m-d H:i:s'),
                    'updated_at' => $region->updated_at->format('Y-m-d H:i:s'),
                ];
            });

        return Inertia::render('dashboard/regions/index', [
            'regions' => $regions,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('dashboard/regions/create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:regions,slug',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
            'sort_order' => 'integer|min:0',
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        Region::create($validated);

        return redirect()->route('regions.index')
            ->with('success', 'Region created successfully.');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Region $region)
    {
        return Inertia::render('dashboard/regions/edit', [
            'region' => [
                'id' => $region->id,
                'name' => $region->name,
                'slug' => $region->slug,
                'description' => $region->description,
                'is_active' => $region->is_active,
                'sort_order' => $region->sort_order,
            ],
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Region $region)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:regions,slug,' . $region->id,
            'description' => 'nullable|string',
            'is_active' => 'boolean',
            'sort_order' => 'integer|min:0',
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $region->update($validated);

        return redirect()->route('regions.index')
            ->with('success', 'Region updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Region $region)
    {
        $productsCount = $region->products()->count();
        
        if ($productsCount > 0) {
            return back()->with('error', "Cannot delete region. It has {$productsCount} product(s) associated with it.");
        }

        $region->delete();

        return redirect()->route('regions.index')
            ->with('success', 'Region deleted successfully.');
    }
}
