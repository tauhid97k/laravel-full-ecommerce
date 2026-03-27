<?php

namespace App\Http\Controllers;

use App\Helpers\PaginationHelper;
use App\Models\Product;
use App\Models\ProductReview;
use App\Notifications\NewReviewReceived;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class ProductReviewController extends Controller
{
    /**
     * Store a new product review.
     */
    public function store(Request $request, int $productId): JsonResponse
    {
        // Manually find the product
        $product = Product::find($productId);

        if (!$product) {
            return response()->json([
                'success' => false,
                'message' => 'Product not found.',
            ], 404);
        }

        if (!Auth::check()) {
            return response()->json([
                'success' => false,
                'message' => 'Please login to write a review.',
            ], 401);
        }

        $validated = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'review' => 'nullable|string|max:2000',
        ]);

        // Check if user already reviewed this product
        $existingReview = ProductReview::where('product_id', $product->id)
            ->where('user_id', Auth::id())
            ->first();

        if ($existingReview) {
            // Update existing review
            $existingReview->update([
                'rating' => $validated['rating'],
                'review' => $validated['review'] ?? null,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Your review has been updated.',
            ]);
        }

        // Create new review
        $review = ProductReview::create([
            'product_id' => $product->id,
            'user_id' => Auth::id(),
            'rating' => $validated['rating'],
            'review' => $validated['review'] ?? null,
        ]);

        // Notify product owner about new review
        if ($product->user) {
            $product->user->notify(new NewReviewReceived($review));
        }

        return response()->json([
            'success' => true,
            'message' => 'Thank you for your review!',
        ]);
    }

    /**
     * Display a listing of product reviews for admin.
     */
    public function index(Request $request): Response
    {
        $reviews = ProductReview::query()
            ->with([
                'user:id,name,username,avatar',
                'user.roles:id,name',
                'product:id,name,slug',
            ])
            ->when($request->filled('rating'), function ($query) use ($request) {
                $query->where('rating', $request->get('rating'));
            })
            ->latest()
            ->paginate(PaginationHelper::getPerPage($request->get('per_page'), 10))
            ->withQueryString();

        return Inertia::render('dashboard/product-reviews/index', [
            'reviews' => $reviews,
            'filters' => [
                'rating' => $request->get('rating', ''),
            ],
        ]);
    }

    /**
     * Remove the specified review.
     */
    public function destroy(ProductReview $productReview): RedirectResponse
    {
        $productReview->delete();

        return redirect()
            ->route('product-reviews.index')
            ->with('success', 'Review deleted successfully.');
    }
}
