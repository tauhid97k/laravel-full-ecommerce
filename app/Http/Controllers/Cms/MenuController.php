<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use App\Models\Cms\Menu;
use App\Models\Cms\MenuItem;
use App\Services\CmsService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MenuController extends Controller
{
    /**
     * Display menus management
     */
    public function index(): Response
    {
        $menus = Menu::with(['allItems' => function ($query) {
            $query->whereNull('parent_id')->with('allChildren')->orderBy('sort_order');
        }])->get();

        return Inertia::render('dashboard/cms/menus/index', [
            'menus' => $menus,
        ]);
    }

    /**
     * Show create menu form
     */
    public function create(): Response
    {
        return Inertia::render('dashboard/cms/menus/create');
    }

    /**
     * Store a new menu
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string',
            'location' => 'required|string|unique:cms_menus,location',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        Menu::create($validated);
        CmsService::clearCache();

        return back()->with('success', 'Menu created successfully.');
    }

    /**
     * Show edit menu form
     */
    public function edit(Menu $menu): Response
    {
        $menu->load(['allItems' => function ($query) {
            $query->whereNull('parent_id')->with('allChildren')->orderBy('sort_order');
        }]);

        return Inertia::render('dashboard/cms/menus/edit', [
            'menu' => $menu,
        ]);
    }

    /**
     * Update a menu
     */
    public function update(Request $request, Menu $menu)
    {
        $validated = $request->validate([
            'name' => 'required|string',
            'location' => 'required|string|unique:cms_menus,location,' . $menu->id,
            'description' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        $menu->update($validated);
        CmsService::clearCache();

        return back()->with('success', 'Menu updated successfully.');
    }

    /**
     * Store a menu item
     */
    public function storeItem(Request $request, Menu $menu)
    {
        $validated = $request->validate([
            'label' => 'required|string',
            'url' => 'nullable|string',
            'route' => 'nullable|string',
            'icon' => 'nullable|string',
            'parent_id' => 'nullable|exists:cms_menu_items,id',
            'open_in_new_tab' => 'boolean',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ]);

        $validated['menu_id'] = $menu->id;
        MenuItem::create($validated);
        CmsService::clearCache();

        return back()->with('success', 'Menu item created successfully.');
    }

    /**
     * Update a menu item
     */
    public function updateItem(Request $request, MenuItem $menuItem)
    {
        $validated = $request->validate([
            'label' => 'required|string',
            'url' => 'nullable|string',
            'route' => 'nullable|string',
            'icon' => 'nullable|string',
            'parent_id' => 'nullable|exists:cms_menu_items,id',
            'open_in_new_tab' => 'boolean',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ]);

        $menuItem->update($validated);
        CmsService::clearCache();

        return back()->with('success', 'Menu item updated successfully.');
    }

    /**
     * Delete a menu item
     */
    public function destroyItem(MenuItem $menuItem)
    {
        $menuItem->delete();
        CmsService::clearCache();

        return back()->with('success', 'Menu item deleted successfully.');
    }

    /**
     * Delete a menu
     */
    public function destroy(Menu $menu)
    {
        $menu->delete();
        CmsService::clearCache();

        return back()->with('success', 'Menu deleted successfully.');
    }
}
