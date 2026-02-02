<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HomepageOffer;
use Illuminate\Http\Request;
use Inertia\Inertia;

class HomepageOfferController extends Controller
{
    public function index()
    {
        $offers = HomepageOffer::ordered()->get();

        return Inertia::render('dashboard/homepage-offers/index', [
            'offers' => $offers,
            'availableIcons' => HomepageOffer::$availableIcons,
            'canCreateMore' => HomepageOffer::canCreateMore(),
        ]);
    }

    public function store(Request $request)
    {
        if (!HomepageOffer::canCreateMore()) {
            return back()->with('error', 'Maximum of 4 homepage offers allowed.');
        }

        $validated = $request->validate([
            'icon' => 'required|string|max:50',
            'offer_type' => 'required|in:discount,delivery,promo',
            'discount_percent' => 'nullable|integer|min:1|max:100',
            'order_number' => 'nullable|integer|min:1',
            'min_order_amount' => 'nullable|numeric|min:0',
            'main_text' => 'required|string|max:100',
            'promo_text' => 'required|string|max:100',
            'sort_order' => 'nullable|integer',
            'is_active' => 'boolean',
        ]);

        $validated['sort_order'] = $validated['sort_order'] ?? HomepageOffer::max('sort_order') + 1;
        $validated['is_active'] = $validated['is_active'] ?? true;

        HomepageOffer::create($validated);

        return back()->with('success', 'Homepage offer created successfully.');
    }

    public function update(Request $request, HomepageOffer $homepageOffer)
    {
        $validated = $request->validate([
            'icon' => 'required|string|max:50',
            'offer_type' => 'required|in:discount,delivery,promo',
            'discount_percent' => 'nullable|integer|min:1|max:100',
            'order_number' => 'nullable|integer|min:1',
            'min_order_amount' => 'nullable|numeric|min:0',
            'main_text' => 'required|string|max:100',
            'promo_text' => 'required|string|max:100',
            'sort_order' => 'nullable|integer',
            'is_active' => 'boolean',
        ]);

        $homepageOffer->update($validated);

        return back()->with('success', 'Homepage offer updated successfully.');
    }

    public function destroy(HomepageOffer $homepageOffer)
    {
        $homepageOffer->delete();

        return back()->with('success', 'Homepage offer deleted successfully.');
    }

    public function toggleStatus(HomepageOffer $homepageOffer)
    {
        $homepageOffer->update([
            'is_active' => !$homepageOffer->is_active,
        ]);

        return back()->with('success', 'Homepage offer status updated.');
    }

    public function reorder(Request $request)
    {
        $validated = $request->validate([
            'offers' => 'required|array',
            'offers.*.id' => 'required|exists:homepage_offers,id',
            'offers.*.sort_order' => 'required|integer',
        ]);

        foreach ($validated['offers'] as $offerData) {
            HomepageOffer::where('id', $offerData['id'])
                ->update(['sort_order' => $offerData['sort_order']]);
        }

        return back()->with('success', 'Offers reordered successfully.');
    }
}
