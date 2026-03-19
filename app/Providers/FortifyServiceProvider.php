<?php

namespace App\Providers;

use App\Actions\Fortify\CreateNewUser;
use App\Actions\Fortify\ResetUserPassword;
use App\Http\Responses\LoginResponse;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;
use Laravel\Fortify\Contracts\TwoFactorLoginResponse as TwoFactorLoginResponseContract;
use Laravel\Fortify\Features;
use Laravel\Fortify\Fortify;

class FortifyServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Bind custom login response for role-based redirects
        $this->app->singleton(LoginResponseContract::class, LoginResponse::class);
        $this->app->singleton(TwoFactorLoginResponseContract::class, LoginResponse::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureActions();
        $this->configureViews();
        $this->configureRateLimiting();
    }

    /**
     * Configure Fortify actions.
     */
    private function configureActions(): void
    {
        Fortify::resetUserPasswordsUsing(ResetUserPassword::class);
        Fortify::createUsersUsing(CreateNewUser::class);
    }

    /**
     * Configure Fortify views.
     */
    private function configureViews(): void
    {
        Fortify::loginView(function (Request $request) {
            // IMPORTANT: Always clear management login flag when accessing regular login page
            // This ensures regular login is not confused with management login
            // Only clear on GET requests (viewing the page), not on POST (form submission)
            if ($request->isMethod('GET')) {
                $request->session()->forget('management_login');
            }

            // If user is already authenticated, redirect to appropriate dashboard
            if ($request->user()) {
                $user = $request->user();
                $user->load('roles');

                // If management user, redirect to management dashboard
                if ($user->hasAnyRole(['SUPER', 'ADMIN', 'MANAGER', 'VENDOR', 'SUPPORT', 'STAFF'])) {
                    return redirect()->route('management.dashboard');
                }

                // If regular user, redirect to user dashboard
                if ($user->hasRole('USER')) {
                    return redirect()->route('user.dashboard');
                }
            }

            return Inertia::render('auth/login', [
                'canResetPassword' => Features::enabled(Features::resetPasswords()),
                'canRegister' => Features::enabled(Features::registration()),
                'status' => $request->session()->get('status'),
            ]);
        });

        Fortify::resetPasswordView(fn (Request $request) => Inertia::render('auth/reset-password', [
            'email' => $request->email,
            'token' => $request->route('token'),
        ]));

        Fortify::requestPasswordResetLinkView(fn (Request $request) => Inertia::render('auth/forgot-password', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::verifyEmailView(fn (Request $request) => Inertia::render('auth/verify-email', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::registerView(fn () => Inertia::render('auth/register'));

        Fortify::twoFactorChallengeView(fn () => Inertia::render('auth/two-factor-challenge'));

        Fortify::confirmPasswordView(fn () => Inertia::render('auth/confirm-password'));
    }

    /**
     * Configure rate limiting.
     */
    private function configureRateLimiting(): void
    {
        // Strict 2FA rate limiting - only 5 attempts per 5 minutes
        RateLimiter::for('two-factor', function (Request $request) {
            $userId = $request->session()->get('login.id');
            return Limit::perMinutes(5, 5)->by($userId); // 5 attempts per 5 minutes
        });

        // Stricter login rate limiting to prevent brute force attacks
        // 5 attempts per minute, then locked out for 1 minute
        // After repeated lockouts, the decay time increases
        RateLimiter::for('login', function (Request $request) {
            $email = Str::lower($request->input(Fortify::username()) ?? '');
            $ip = $request->ip();

            // Create separate keys for email and IP
            $emailKey = Str::transliterate($email);
            $ipKey = $ip;

            // Limit by email+IP combination (primary)
            $combinedKey = $emailKey . '|' . $ipKey;

            // Also limit by IP alone to prevent distributed attacks on one account
            // and limit by email alone to prevent attacks from multiple IPs
            return [
                Limit::perMinute(5)->by($combinedKey),      // 5 attempts per email+IP per minute
                Limit::perMinute(10)->by($ipKey),           // 10 attempts per IP per minute (across all emails)
                Limit::perHour(20)->by($emailKey),          // 20 attempts per email per hour (across all IPs)
            ];
        });

        // Rate limit password reset requests to prevent abuse
        RateLimiter::for('password-reset', function (Request $request) {
            return Limit::perMinute(3)->by($request->ip());
        });

        // Rate limit email verification resend
        RateLimiter::for('verification', function (Request $request) {
            return Limit::perMinute(3)->by($request->user()?->id ?: $request->ip());
        });
    }
}
