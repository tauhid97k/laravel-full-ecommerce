<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserRole
{
    /**
     * Handle an incoming request.
     * Ensures the authenticated user has the 'USER' role.
     * Blocks access to user routes for management roles.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        // If not authenticated, redirect to user login
        if (!$user) {
            return redirect()->route('login')->with('error', 'Please login to access this page.');
        }

        // Check if user has the 'USER' role
        if (!$user->hasRole('USER')) {
            // If user has management role, redirect to management dashboard
            if ($user->hasAnyRole(['SUPER', 'ADMIN', 'MANAGER', 'VENDOR', 'SUPPORT', 'STAFF'])) {
                return redirect()->route('management.dashboard')->with('error', 'You do not have permission to access the user dashboard.');
            }
            
            // Otherwise redirect to login
            return redirect()->route('login')->with('error', 'Access denied. User role required.');
        }

        return $next($request);
    }
}

