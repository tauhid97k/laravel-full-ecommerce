<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ReservationTable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReservationTableController extends Controller
{
    /**
     * Display tables list
     */
    public function index(): Response
    {
        $tables = ReservationTable::withCount(['reservations as upcoming_reservations_count' => function ($query) {
            $query->where('reservation_date', '>=', today())
                  ->whereIn('status', ['pending', 'confirmed']);
        }])
        ->ordered()
        ->get();

        return Inertia::render('dashboard/reservations/tables/index', [
            'tables' => $tables,
            'totalCapacity' => ReservationTable::getTotalCapacity(),
        ]);
    }

    /**
     * Store a new table
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'location' => 'nullable|string|max:255',
            'min_capacity' => 'required|integer|min:1|max:100',
            'max_capacity' => 'required|integer|min:1|max:100|gte:min_capacity',
            'description' => 'nullable|string|max:1000',
            'is_active' => 'boolean',
            'sort_order' => 'integer|min:0',
        ]);

        ReservationTable::create($validated);

        return back()->with('success', 'Table created successfully.');
    }

    /**
     * Update a table
     */
    public function update(Request $request, ReservationTable $table): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'location' => 'nullable|string|max:255',
            'min_capacity' => 'required|integer|min:1|max:100',
            'max_capacity' => 'required|integer|min:1|max:100|gte:min_capacity',
            'description' => 'nullable|string|max:1000',
            'is_active' => 'boolean',
            'sort_order' => 'integer|min:0',
        ]);

        $table->update($validated);

        return back()->with('success', 'Table updated successfully.');
    }

    /**
     * Delete a table
     */
    public function destroy(ReservationTable $table): RedirectResponse
    {
        // Check if table has upcoming reservations
        $hasUpcoming = $table->reservations()
            ->where('reservation_date', '>=', today())
            ->whereIn('status', ['pending', 'confirmed'])
            ->exists();

        if ($hasUpcoming) {
            return back()->with('error', 'Cannot delete table with upcoming reservations.');
        }

        $table->delete();

        return back()->with('success', 'Table deleted successfully.');
    }

    /**
     * Toggle table active status
     */
    public function toggleStatus(ReservationTable $table): RedirectResponse
    {
        $table->update(['is_active' => !$table->is_active]);

        $status = $table->is_active ? 'activated' : 'deactivated';
        return back()->with('success', "Table {$status} successfully.");
    }
}
