<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\ShippingZone;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ShippingZoneController extends Controller
{
    /**
     * Display a listing of shipping zones.
     */
    public function index(Request $request): Response
    {
        $zones = ShippingZone::query()
            ->when($request->get('search'), function ($query, $search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('country', 'like', "%{$search}%");
            })
            ->when($request->has('status'), function ($query) use ($request) {
                if ($request->get('status') === 'active') {
                    $query->where('is_active', true);
                } elseif ($request->get('status') === 'inactive') {
                    $query->where('is_active', false);
                }
            })
            ->ordered()
            ->get()
            ->map(function ($zone) {
                return [
                    'id' => $zone->id,
                    'name' => $zone->name,
                    'country' => $zone->country,
                    'cities' => $zone->cities ?? [],
                    'areas' => $zone->areas ?? [],
                    'charge' => $zone->charge,
                    'charge_in_ksh' => $zone->charge_in_ksh,
                    'formatted_charge' => $zone->formatted_charge,
                    'free_shipping_threshold' => $zone->free_shipping_threshold,
                    'free_shipping_threshold_in_ksh' => $zone->free_shipping_threshold_in_ksh,
                    'is_active' => $zone->is_active,
                    'sort_order' => $zone->sort_order,
                    'description' => $zone->description,
                    'created_at' => $zone->created_at->toISOString(),
                    'updated_at' => $zone->updated_at->toISOString(),
                ];
            });

        return Inertia::render('dashboard/shipping-zones/index', [
            'zones' => $zones,
            'filters' => [
                'search' => $request->get('search', ''),
                'status' => $request->get('status', ''),
            ],
        ]);
    }

    /**
     * Show the form for creating a new shipping zone.
     */
    public function create(): Response
    {
        return Inertia::render('dashboard/shipping-zones/create');
    }

    /**
     * Store a newly created shipping zone.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'country' => ['required', 'string', 'max:100'],
            'cities' => ['nullable', 'array'],
            'cities.*' => ['string', 'max:100'],
            'areas' => ['nullable', 'array'],
            'areas.*' => ['string', 'max:100'],
            'charge' => ['required', 'numeric', 'min:0'],
            'free_shipping_threshold' => ['nullable', 'numeric', 'min:0'],
            'is_active' => ['boolean'],
            'sort_order' => ['integer', 'min:0'],
            'description' => ['nullable', 'string'],
        ]);

        // Convert charge to cents
        $validated['charge'] = (int)($validated['charge'] * 100);
        
        // Convert free shipping threshold to cents if provided
        if (isset($validated['free_shipping_threshold'])) {
            $validated['free_shipping_threshold'] = (int)($validated['free_shipping_threshold'] * 100);
        }

        ShippingZone::create($validated);

        return redirect()->route('dashboard.shipping-zones.index')
            ->with('success', 'Shipping zone created successfully.');
    }

    /**
     * Show the form for editing the specified shipping zone.
     */
    public function edit(ShippingZone $shippingZone): Response
    {
        return Inertia::render('dashboard/shipping-zones/edit', [
            'zone' => [
                'id' => $shippingZone->id,
                'name' => $shippingZone->name,
                'country' => $shippingZone->country,
                'cities' => $shippingZone->cities ?? [],
                'areas' => $shippingZone->areas ?? [],
                'charge' => $shippingZone->charge_in_ksh,
                'free_shipping_threshold' => $shippingZone->free_shipping_threshold_in_ksh,
                'is_active' => $shippingZone->is_active,
                'sort_order' => $shippingZone->sort_order,
                'description' => $shippingZone->description,
            ],
        ]);
    }

    /**
     * Update the specified shipping zone.
     */
    public function update(Request $request, ShippingZone $shippingZone): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'country' => ['required', 'string', 'max:100'],
            'cities' => ['nullable', 'array'],
            'cities.*' => ['string', 'max:100'],
            'areas' => ['nullable', 'array'],
            'areas.*' => ['string', 'max:100'],
            'charge' => ['required', 'numeric', 'min:0'],
            'free_shipping_threshold' => ['nullable', 'numeric', 'min:0'],
            'is_active' => ['boolean'],
            'sort_order' => ['integer', 'min:0'],
            'description' => ['nullable', 'string'],
        ]);

        // Convert charge to cents
        $validated['charge'] = (int)($validated['charge'] * 100);
        
        // Convert free shipping threshold to cents if provided
        if (isset($validated['free_shipping_threshold'])) {
            $validated['free_shipping_threshold'] = (int)($validated['free_shipping_threshold'] * 100);
        }

        $shippingZone->update($validated);

        return redirect()->route('dashboard.shipping-zones.index')
            ->with('success', 'Shipping zone updated successfully.');
    }

    /**
     * Remove the specified shipping zone.
     */
    public function destroy(ShippingZone $shippingZone): RedirectResponse
    {
        $shippingZone->delete();

        return redirect()->route('dashboard.shipping-zones.index')
            ->with('success', 'Shipping zone deleted successfully.');
    }
}
