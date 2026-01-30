<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Fortify\Features;

class ManagementLoginController extends Controller
{
    /**
     * Show the management login form.
     */
    public function showLoginForm(Request $request): Response|RedirectResponse
    {
        // If already authenticated with management role, redirect to dashboard
        if (Auth::check()) {
            $user = Auth::user();
            $user->load('roles');
            if ($user->hasAnyRole(['SUPER', 'ADMIN', 'MANAGER', 'VENDOR', 'SUPPORT', 'STAFF'])) {
                return redirect()->route('management.dashboard');
            }
        }

        // Set flag in session to indicate management login
        // This will be used by LoginResponse to redirect correctly
        $request->session()->put('management_login', true);

        return Inertia::render('auth/management/login', [
            'canResetPassword' => Features::enabled(Features::resetPasswords()),
            'status' => $request->session()->get('status'),
        ]);
    }
}

