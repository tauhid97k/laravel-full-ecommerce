<?php

namespace App\Http\Controllers;

use App\Models\ModerationSetting;
use App\Models\Product;
use App\Notifications\ContentApproved;
use App\Notifications\ContentRejected;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ModerationController extends Controller
{
    /**
     * Display the moderation queue.
     */
    public function index(Request $request): Response
    {
        // Pending products (moderation_status = pending)
        $pendingProducts = Product::query()
            ->select([
                'id', 'user_id', 'name', 'slug', 'price',
                'status', 'moderation_status', 'moderated_at', 'created_at',
            ])
            ->with([
                'user:id,name,email',
                'categories:id,name',
            ])
            ->where('moderation_status', 'pending')
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->get('search');
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('sku', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        // Add featured image URL and price attributes
        $pendingProducts->through(function ($product) {
            $product->featured_image_url = $product->featured_image_url;
            $product->formatted_price = $product->formatted_price;
            return $product;
        });

        return Inertia::render('dashboard/moderation/index', [
            'pendingProducts' => $pendingProducts,
            'filters' => [
                'search' => $request->get('search', ''),
            ],
            'counts' => [
                'products' => Product::where('moderation_status', 'pending')->count(),
            ],
            'settings' => [
                'products_require_approval' => ModerationSetting::productsRequireApproval(),
            ],
        ]);
    }

    /**
     * Approve a product.
     */
    public function approveProduct(Request $request, Product $product): RedirectResponse
    {
        $product->update([
            'moderation_status' => 'approved',
            'moderated_at' => now(),
            'moderated_by' => $request->user()->id,
        ]);

        // Notify the product owner
        if ($product->user) {
            $product->user->notify(new ContentApproved($product));
        }

        return back()->with('success', 'Product approved and published successfully.');
    }

    /**
     * Reject a product.
     */
    public function rejectProduct(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'reason' => 'nullable|string|max:500',
        ]);

        $product->update([
            'moderation_status' => 'rejected',
            'moderated_at' => now(),
            'moderated_by' => $request->user()->id,
        ]);

        // Notify the product owner
        if ($product->user) {
            $product->user->notify(new ContentRejected($product, $validated['reason'] ?? null));
        }

        return back()->with('success', 'Product rejected.');
    }

    /**
     * Update moderation settings.
     */
    public function updateSettings(Request $request): RedirectResponse
    {
        $request->validate([
            'key' => 'required|string|in:products_require_approval',
            'value' => 'required|boolean',
        ]);

        ModerationSetting::setValue($request->key, $request->value);

        return back();
    }
}
