<?php

namespace App\Auth;

use Illuminate\Auth\SessionGuard;
use Illuminate\Contracts\Auth\UserProvider;
use Illuminate\Contracts\Session\Session;
use Symfony\Component\HttpFoundation\Request;

class SecureSessionGuard extends SessionGuard
{
    /**
     * Get the remember me cookie duration in minutes.
     * Standard security practice: 7-14 days for remember me tokens.
     * Default Laravel is 5 years which is insecure.
     */
    protected function getRememberDuration(): int
    {
        // Default: 7 days (10080 minutes)
        // Can be configured via config
        return (int) config('auth.remember_duration', 10080);
    }

    /**
     * Queue the recaller cookie into the cookie jar.
     *
     * @param  \Illuminate\Contracts\Auth\Authenticatable  $user
     * @return void
     */
    protected function queueRecallerCookie($user)
    {
        $this->getCookieJar()->queue($this->createRecaller(
            $user->getAuthIdentifier().'|'.$user->getRememberToken().'|'.$user->getAuthPassword()
        ));
    }

    /**
     * Create a "remember me" cookie for a given ID.
     * Ensures httpOnly and secure flags are properly set for security.
     *
     * @param  string  $value
     * @return \Symfony\Component\HttpFoundation\Cookie
     */
    protected function createRecaller($value)
    {
        return $this->getCookieJar()->make(
            $this->getRecallerName(),
            $value,
            $this->getRememberDuration(),
            config('session.path'),
            config('session.domain'),
            config('session.secure', false),  // HTTPS only in production
            true,                              // httpOnly = true (prevents JS access)
            false,                             // raw
            config('session.same_site', 'lax') // SameSite protection
        );
    }
}
