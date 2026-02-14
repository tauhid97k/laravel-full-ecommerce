<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class SessionTimeout
{
    /**
     * Session inactivity timeout in minutes.
     * Standard security practice: 2 hours for general websites.
     * Banking/financial sites typically use 15-30 minutes.
     */
    protected int $inactivityTimeout;

    /**
     * Absolute session timeout in minutes (max session duration regardless of activity).
     * Forces re-authentication after this period for security.
     */
    protected int $absoluteTimeout;

    public function __construct()
    {
        // Inactivity timeout: 2 hours (120 minutes) - standard for secure websites
        $this->inactivityTimeout = (int) config('session.inactivity_timeout', 120);
        
        // Absolute timeout: 8 hours - force re-login even with activity
        $this->absoluteTimeout = (int) config('session.absolute_timeout', 480);
    }

    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (Auth::check()) {
            $now = time();
            
            // Check absolute session timeout (session start time)
            $sessionStartTime = $request->session()->get('session_start_time');
            if (!$sessionStartTime) {
                // Initialize session start time
                $request->session()->put('session_start_time', $now);
            } else {
                $sessionDuration = ($now - $sessionStartTime) / 60; // in minutes
                
                if ($sessionDuration >= $this->absoluteTimeout) {
                    return $this->logoutAndRedirect($request, 'Your session has expired for security reasons. Please log in again.');
                }
            }
            
            // Check inactivity timeout (last activity time)
            $lastActivity = $request->session()->get('last_activity_time');
            if ($lastActivity) {
                $inactiveMinutes = ($now - $lastActivity) / 60;
                
                if ($inactiveMinutes >= $this->inactivityTimeout) {
                    return $this->logoutAndRedirect($request, 'You have been logged out due to inactivity.');
                }
            }
            
            // Update last activity time
            $request->session()->put('last_activity_time', $now);
        }

        return $next($request);
    }

    /**
     * Logout the user and redirect to appropriate login page.
     */
    protected function logoutAndRedirect(Request $request, string $message): Response
    {
        $user = Auth::user();
        $isManagementUser = $user && $user->hasAnyRole(['SUPER', 'ADMIN', 'MANAGER', 'VENDOR', 'SUPPORT', 'STAFF']);
        
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        $redirectRoute = $isManagementUser ? 'management.login' : 'login';
        
        return redirect()->route($redirectRoute)->with('status', $message);
    }
}
