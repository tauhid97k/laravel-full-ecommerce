<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DeliverySetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DeliverySettingController extends Controller
{
    /**
     * Display delivery settings page
     */
    public function index(): Response
    {
        $settings = DeliverySetting::getAllSettings();

        return Inertia::render('dashboard/delivery-settings/index', [
            'settings' => $settings,
            'groups' => [
                'store_pickup' => [
                    'title' => 'Store Pickup',
                    'description' => 'Settings for customers who want to collect orders from the store',
                    'icon' => 'Package',
                ],
                'nairobi' => [
                    'title' => 'Inside Nairobi',
                    'description' => 'Delivery settings for orders within Nairobi city',
                    'icon' => 'Truck',
                ],
                'countrywide' => [
                    'title' => 'Outside Nairobi (Countrywide)',
                    'description' => 'Delivery settings for orders outside Nairobi',
                    'icon' => 'Globe',
                ],
            ],
        ]);
    }

    /**
     * Update delivery settings
     */
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'store_pickup_enabled' => 'required|boolean',
            'store_pickup_fee' => 'required|integer|min:0',
            'nairobi_enabled' => 'required|boolean',
            'nairobi_free_delivery_threshold' => 'required|integer|min:0',
            'nairobi_delivery_fee' => 'required|integer|min:0',
            'countrywide_enabled' => 'required|boolean',
            'countrywide_delivery_fee' => 'required|integer|min:0',
            'countrywide_bottle_limit' => 'required|integer|min:1',
            'countrywide_extra_bottle_fee' => 'required|integer|min:0',
        ]);

        // Update each setting
        foreach ($validated as $key => $value) {
            $type = is_bool($value) ? 'boolean' : 'integer';
            DeliverySetting::set($key, $value ? '1' : '0', $type);
            
            // For non-boolean values, set as integer
            if (!is_bool($value)) {
                DeliverySetting::set($key, (string) $value, 'integer');
            }
        }

        // Clear cache
        DeliverySetting::clearCache();

        return back()->with('success', 'Delivery settings updated successfully.');
    }
}
