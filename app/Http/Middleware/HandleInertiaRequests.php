<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Middleware;
use App\Models\Category;
use App\Models\Region;
use App\Services\CmsService;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        $user = $request->user();

        // Load roles if user is authenticated
        if ($user) {
            $user->load('roles');
        }

        // Get CMS data for frontend (with error handling)
        try {
            $cmsData = CmsService::getCmsData();
        } catch (\Exception $e) {
            Log::warning('Failed to load CMS data: ' . $e->getMessage());
            $cmsData = [
                'settings' => [],
                'sections' => [],
                'faqs' => [],
            ];
        }

        // Get SEO data for current page
        $seoData = null;
        try {
            $currentRoute = $request->route()?->getName();
            if ($currentRoute) {
                $seoData = CmsService::getSeoData($currentRoute);
            }
        } catch (\Exception $e) {
            Log::warning('Failed to load SEO data: ' . $e->getMessage());
        }

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'avatar' => $user->getFirstMediaUrl('avatar'),
                    'email_verified_at' => $user->email_verified_at?->toISOString(),
                    'two_factor_enabled' => $user->two_factor_enabled ?? false,
                    'created_at' => $user->created_at->toISOString(),
                    'updated_at' => $user->updated_at->toISOString(),
                    'roles' => $user->roles->pluck('name')->toArray(),
                    'is_admin' => $user->hasAnyRole(['SUPER', 'ADMIN']),
                ] : null,
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'headerNotifications' => fn () => $this->getNotifications($request),
            'cms' => $cmsData,
            'seo' => $seoData,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'info' => fn () => $request->session()->get('info'),
                'warning' => fn () => $request->session()->get('warning'),
            ],
            'navData' => fn () => $this->getNavData(),
        ];
    }

    /**
     * Get navigation data for the public header.
     */
    protected function getNavData(): array
    {
        try {
            $featuredCategories = Category::active()
                ->whereNull('parent_id')
                ->where('is_featured', true)
                ->with(['children' => fn ($q) => $q->active()->ordered()->select('id', 'name', 'slug', 'parent_id')])
                ->ordered()
                ->get(['id', 'name', 'slug'])
                ->toArray();

            $shopMenuCategories = Category::active()
                ->whereNull('parent_id')
                ->where('show_in_under_shop_menu', true)
                ->with(['children' => fn ($q) => $q->active()->ordered()->select('id', 'name', 'slug', 'parent_id')])
                ->ordered()
                ->get(['id', 'name', 'slug'])
                ->toArray();

            $regions = Region::active()
                ->ordered()
                ->get(['id', 'name', 'slug'])
                ->toArray();

            return compact('featuredCategories', 'shopMenuCategories', 'regions');
        } catch (\Exception $e) {
            Log::warning('Failed to load nav data: ' . $e->getMessage());
            return ['featuredCategories' => [], 'shopMenuCategories' => [], 'regions' => []];
        }
    }

    /**
     * Get notifications data for the authenticated user.
     */
    protected function getNotifications(Request $request): ?array
    {
        if (! $request->user()) {
            return null;
        }

        $notifications = $request->user()
            ->notifications()
            ->latest()
            ->take(10)
            ->get()
            ->map(fn ($notification) => [
                'id' => $notification->id,
                'type' => $notification->data['type'] ?? 'system',
                'title' => $notification->data['title'] ?? 'Notification',
                'message' => $notification->data['message'] ?? '',
                'data' => $notification->data,
                'read_at' => $notification->read_at?->toISOString(),
                'created_at' => $notification->created_at->toISOString(),
            ]);

        return [
            'items' => $notifications,
            'unread_count' => $request->user()->unreadNotifications()->count(),
        ];
    }
}
