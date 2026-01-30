<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\OrderDiscount;
use App\Models\Cms\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderDiscountController extends Controller
{
    /**
     * Display the order discounts management page.
     */
    public function index(): Response
    {
        $discounts = OrderDiscount::orderBy('order_number')->get();
        $offersVisible = Setting::get('offers_section_visible', 'true') === 'true';

        return Inertia::render('dashboard/order-discounts/index', [
            'discounts' => $discounts,
            'offersVisible' => $offersVisible,
        ]);
    }

    /**
     * Store a new order discount.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'order_number' => 'required|integer|min:1|unique:order_discounts,order_number',
            'discount_percentage' => 'required|numeric|min:0|max:100',
            'title' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:500',
            'icon' => 'nullable|string|max:50',
            'color' => 'nullable|string|max:50',
            'is_active' => 'boolean',
        ]);

        $discount = OrderDiscount::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Order discount created successfully.',
            'discount' => $discount,
        ]);
    }

    /**
     * Update an existing order discount.
     */
    public function update(Request $request, OrderDiscount $orderDiscount): JsonResponse
    {
        $validated = $request->validate([
            'order_number' => 'required|integer|min:1|unique:order_discounts,order_number,' . $orderDiscount->id,
            'discount_percentage' => 'required|numeric|min:0|max:100',
            'title' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:500',
            'icon' => 'nullable|string|max:50',
            'color' => 'nullable|string|max:50',
            'is_active' => 'boolean',
        ]);

        $orderDiscount->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Order discount updated successfully.',
            'discount' => $orderDiscount->fresh(),
        ]);
    }

    /**
     * Delete an order discount.
     */
    public function destroy(OrderDiscount $orderDiscount): JsonResponse
    {
        $orderDiscount->delete();

        return response()->json([
            'success' => true,
            'message' => 'Order discount deleted successfully.',
        ]);
    }

    /**
     * Toggle offers section visibility.
     */
    public function toggleVisibility(Request $request): JsonResponse
    {
        $visible = $request->boolean('visible');
        Setting::set('offers_section_visible', $visible ? 'true' : 'false', 'boolean', 'offers');

        return response()->json([
            'success' => true,
            'message' => $visible ? 'Offers section is now visible.' : 'Offers section is now hidden.',
            'visible' => $visible,
        ]);
    }
}
