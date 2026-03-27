<?php

namespace App\Http\Responses;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;
use Symfony\Component\HttpFoundation\Response;

class LoginResponse implements LoginResponseContract
{
    /**
     * Create an HTTP response that represents the object.
     * Redirects users to appropriate dashboard based on their role.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Symfony\Component\HttpFoundation\Response
     */
    public function toResponse($request): Response
    {
        $user = $request->user();

        if (!$user) {
            // Check if coming from management login
            if ($request->session()->has('management_login')) {
                return redirect()->route('management.login');
            }
            return redirect()->route('login');
        }

        // Refresh roles to ensure they're loaded
        $user->refresh();
        $user->load('roles');
        
        // If user has no roles, assign USER role by default (for existing users)
        if ($user->roles->isEmpty()) {
            Log::warning('User has no roles, assigning USER role', [
                'user_id' => $user->id,
                'user_email' => $user->email,
            ]);
            
            try {
                $user->assignRole('USER');
                $user->load('roles'); // Reload roles after assignment
            } catch (\Exception $e) {
                Log::error('Failed to assign USER role', [
                    'user_id' => $user->id,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        // Check if login was from management login page
        // ONLY check session flag - referrer is unreliable
        $isManagementLogin = $request->session()->has('management_login');
        
        // Clear the flag after checking (only if it was set)
        if ($isManagementLogin) {
            $request->session()->forget('management_login');
        }

        // If this is a regular login (not management login)
        if (!$isManagementLogin) {
            // Only allow users with USER role to login via regular login
            // Check if user has USER role (case-insensitive check)
            $hasUserRole = $user->hasRole('USER') || $user->hasRole('user');
            
            if (!$hasUserRole) {
                // Logout the user and show error
                Auth::logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();
                
                Log::warning('User login rejected - no USER role', [
                    'user_id' => $user->id,
                    'user_email' => $user->email,
                    'roles' => $user->roles->pluck('name')->toArray(),
                ]);
                
                return redirect()->route('login')->withErrors([
                    'email' => 'These credentials do not match our records.',
                ]);
            }
            
            // User has USER role, redirect to user dashboard
            // Use Inertia::location() to force full page reload and refresh CSRF token
            return \Inertia\Inertia::location('/user/dashboard');
        }

        // This is a management login
        // Only allow management roles
        if (!$user->hasAnyRole(['SUPER', 'ADMIN', 'MANAGER', 'VENDOR', 'SUPPORT', 'STAFF'])) {
            // Logout the user and show error
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
            
            return redirect()->route('management.login')->withErrors([
                'email' => 'These credentials do not match our records.',
            ]);
        }

        // User has management role, redirect to management dashboard
        // Use Inertia::location() to force full page reload and refresh CSRF token
        return \Inertia\Inertia::location('/management/dashboard');
    }
}

