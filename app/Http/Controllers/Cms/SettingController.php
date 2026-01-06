<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use App\Models\Cms\Setting;
use App\Services\CmsService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    /**
     * Display settings management page
     */
    public function index(Request $request): Response
    {
        $allSettings = Setting::orderBy('group')->orderBy('key')->get();
        $settings = $allSettings->groupBy('group')->map(function ($items) {
            return $items->values();
        })->toArray();

        $groups = Setting::distinct('group')->pluck('group')->toArray();
        
        // Get requested group or default to first available group
        $requestedGroup = $request->get('group');
        $group = $requestedGroup && in_array($requestedGroup, $groups) 
            ? $requestedGroup 
            : (!empty($groups) ? $groups[0] : 'site');

        return Inertia::render('dashboard/cms/settings/index', [
            'settings' => $settings,
            'currentGroup' => $group,
            'groups' => $groups,
        ]);
    }

    /**
     * Update settings
     */
    public function update(Request $request)
    {
        $validated = $request->validate([
            'settings' => 'required|array',
            'settings.*.key' => 'required|string',
            'settings.*.value' => 'nullable',
            'settings.*.type' => 'required|string',
            'settings.*.group' => 'required|string',
        ]);

        foreach ($validated['settings'] as $settingData) {
            Setting::updateOrCreate(
                ['key' => $settingData['key']],
                [
                    'value' => $settingData['value'] ?? '',
                    'type' => $settingData['type'],
                    'group' => $settingData['group'],
                ]
            );
        }

        CmsService::clearCache();

        return back()->with('success', 'Settings updated successfully.');
    }

    /**
     * Store a new setting
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'key' => 'required|string|unique:cms_settings,key',
            'value' => 'nullable',
            'type' => 'required|string|in:text,textarea,image,boolean,json',
            'group' => 'required|string',
            'description' => 'nullable|string',
        ]);

        Setting::create($validated);
        CmsService::clearCache();

        return back()->with('success', 'Setting created successfully.');
    }

    /**
     * Delete a setting
     */
    public function destroy(Setting $setting)
    {
        $setting->delete();
        CmsService::clearCache();

        return back()->with('success', 'Setting deleted successfully.');
    }
}
