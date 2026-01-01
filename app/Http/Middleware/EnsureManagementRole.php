<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureManagementRole
{
    /**
     * Handle an incoming request.
     * Ensures the authenticated user has a management role (not 'USER').
     * Blocks access to management routes for regular users.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        // If not authenticated, redirect to management login
        if (!$user) {
            return redirect()->route('management.login')->with('error', 'Please login to access this page.');
        }

        // Check if user has a management role
        $hasManagementRole = $user->hasAnyRole(['SUPER', 'ADMIN', 'MANAGER', 'VENDOR', 'SUPPORT', 'STAFF']);

        if (!$hasManagementRole) {
            // If user has only 'USER' role, redirect to user dashboard
            if ($user->hasRole('USER')) {
                return redirect()->route('user.dashboard')->with('error', 'You do not have permission to access the management dashboard.');
            }
            
            // Otherwise redirect to management login
            return redirect()->route('management.login')->with('error', 'Access denied. Management role required.');
        }

        return $next($request);
    }
}

