<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Helpers\PaginationHelper;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role as SpatieRole;

class UserController extends Controller
{
    /**
     * Display a listing of users.
     */
    public function index(Request $request): Response
    {
        $users = User::query()
            ->with('roles:id,name')
            ->withCount(['products', 'orders'])
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->get('search');
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('username', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('role'), function ($query) use ($request) {
                $query->whereHas('roles', function ($q) use ($request) {
                    $q->where('name', $request->get('role'));
                });
            })
            ->when($request->filled('status'), function ($query) use ($request) {
                $status = $request->get('status');
                if ($status === 'banned') {
                    $query->whereNotNull('banned_at');
                } elseif ($status === 'active') {
                    $query->whereNull('banned_at');
                }
            })
            ->whereDoesntHave('roles', function ($query) {
                $query->where('name', Role::SUPER->value);
            })
            ->latest()
            ->paginate(PaginationHelper::getPerPage($request->get('per_page'), 10))
            ->withQueryString();

        // Get roles for create/edit modals
        $roles = SpatieRole::whereNot('name', Role::SUPER->value)
            ->select('id', 'name')
            ->get();

        return Inertia::render('dashboard/users/index', [
            'users' => $users,
            'roles' => $roles,
            'filters' => [
                'search' => $request->get('search', ''),
                'status' => $request->get('status', ''),
                'role' => $request->get('role', ''),
            ],
        ]);
    }

    /**
     * Store a newly created user.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'roles' => ['required', 'array', 'min:1'],
            'roles.*' => ['string', 'exists:roles,name'],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
        ]);

        $user->syncRoles($validated['roles']);

        return back()->with('success', 'User created successfully.');
    }

    /**
     * Display the specified user.
     */
    public function show(Request $request, User $user): Response
    {
        $user->load('roles:id,name');
        $user->loadCount(['products', 'orders']);

        $tab = $request->get('tab', 'products');
        $perPage = $request->get('per_page', 10);

        $tabData = null;

        if ($tab === 'products') {
            $tabData = $user->products()
                ->with(['categories:id,name', 'media'])
                ->select('id', 'user_id', 'name', 'slug', 'status', 'price', 'discount_type', 'discount_value', 'stock_count', 'created_at')
                ->latest()
                ->paginate($perPage)
                ->withQueryString()
                ->through(fn ($product) => [
                    'id' => $product->id,
                    'name' => $product->name,
                    'slug' => $product->slug,
                    'status' => $product->status,
                    'featured_image_url' => $product->featured_image_url,
                    'formatted_price' => $product->formatted_price,
                    'formatted_discounted_price' => $product->formatted_discounted_price,
                    'discount_percentage' => $product->discount_percentage,
                    'stock_count' => $product->stock_count,
                    'created_at' => $product->created_at,
                    'categories' => $product->categories,
                ]);
        } elseif ($tab === 'orders') {
            $tabData = $user->orders()
                ->with(['items.product:id,name,slug'])
                ->select('id', 'user_id', 'order_number', 'status', 'total_amount', 'created_at')
                ->latest()
                ->paginate($perPage)
                ->withQueryString();
        }

        return Inertia::render('dashboard/users/show', [
            'user' => $user,
            'tabData' => $tabData,
            'activeTab' => $tab,
        ]);
    }

    /**
     * Update the specified user.
     */
    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
            'roles' => ['required', 'array', 'min:1'],
            'roles.*' => ['string', 'exists:roles,name'],
        ]);

        $user->update([
            'name' => $validated['name'],
            'email' => $validated['email'],
        ]);

        if (!empty($validated['password'])) {
            $user->update(['password' => Hash::make($validated['password'])]);
        }

        $user->syncRoles($validated['roles']);

        return back()->with('success', 'User updated successfully.');
    }

    /**
     * Remove the specified user.
     */
    public function destroy(User $user): RedirectResponse
    {
        // Prevent deleting super admin
        if ($user->hasRole(Role::SUPER->value)) {
            return back()->with('error', 'Cannot delete super admin.');
        }

        $user->delete();

        return back()->with('success', 'User deleted successfully.');
    }

    /**
     * Ban a user.
     */
    public function ban(Request $request, User $user): RedirectResponse
    {
        // Prevent banning super admin
        if ($user->hasRole(Role::SUPER->value)) {
            return back()->with('error', 'Cannot ban super admin.');
        }

        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        $user->update([
            'banned_at' => now(),
            'ban_reason' => $validated['reason'] ?? null,
        ]);

        return back()->with('success', 'User banned successfully.');
    }

    /**
     * Unban a user.
     */
    public function unban(User $user): RedirectResponse
    {
        $user->update([
            'banned_at' => null,
            'ban_reason' => null,
        ]);

        return back()->with('success', 'User unbanned successfully.');
    }
}
