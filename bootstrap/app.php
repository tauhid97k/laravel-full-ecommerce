<?php

use App\Http\Middleware\CheckBanned;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\SecurityHeaders;
use App\Http\Middleware\SessionTimeout;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        channels: __DIR__.'/../routes/channels.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Trust all proxies (Railway, load balancers) to fix HTTPS URL generation
        $middleware->trustProxies(at: '*', headers: Request::HEADER_X_FORWARDED_FOR |
            Request::HEADER_X_FORWARDED_HOST |
            Request::HEADER_X_FORWARDED_PORT |
            Request::HEADER_X_FORWARDED_PROTO |
            Request::HEADER_X_FORWARDED_AWS_ELB);

        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            SecurityHeaders::class,
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
            CheckBanned::class,
            SessionTimeout::class,
        ]);

        // Exclude payment callbacks from CSRF verification (called by payment gateway servers)
        $middleware->validateCsrfTokens(except: [
            'api/v1/payments/callback/pesapal',
            'api/v1/payments/callback/mpesa',
        ]);

        // Register middleware aliases for role-based access control and payment verification
        $middleware->alias([
            'role.user' => \App\Http\Middleware\EnsureUserRole::class,
            'role.management' => \App\Http\Middleware\EnsureManagementRole::class,
            'verify.pesapal' => \App\Http\Middleware\VerifyPesapalIpn::class,
            'verify.mpesa' => \App\Http\Middleware\VerifyMpesaIpn::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
