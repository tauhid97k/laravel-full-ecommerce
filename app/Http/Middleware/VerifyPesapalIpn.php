<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class VerifyPesapalIpn
{
    /**
     * Known Pesapal IPN IP addresses.
     * Update these based on Pesapal's documentation or by contacting their support.
     *
     * @var array<string>
     */
    protected array $allowedIps = [
        // Pesapal Production IPs (verify with Pesapal support)
        '41.215.130.0/24',   // Pesapal Kenya range
        '196.201.214.0/24',  // Pesapal range
        '102.215.0.0/16',    // Pesapal Africa range
    ];

    /**
     * Verify the IPN request is from Pesapal.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Skip IP verification in local/testing environments
        if (app()->environment(['local', 'testing'])) {
            return $next($request);
        }

        // Get additional allowed IPs from environment (comma-separated)
        $envIps = env('PESAPAL_ALLOWED_IPS', '');
        if (!empty($envIps)) {
            $this->allowedIps = array_merge(
                $this->allowedIps,
                array_map('trim', explode(',', $envIps))
            );
        }

        $clientIp = $request->ip();

        // Check if IP is in allowed list
        if (!$this->isIpAllowed($clientIp)) {
            Log::warning('Pesapal IPN: Unauthorized IP attempted access', [
                'ip' => $clientIp,
                'request' => $request->all(),
                'user_agent' => $request->userAgent(),
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Unauthorized',
            ], 403);
        }

        return $next($request);
    }

    /**
     * Check if the given IP is in the allowed list.
     */
    protected function isIpAllowed(string $ip): bool
    {
        foreach ($this->allowedIps as $allowedIp) {
            if ($this->ipInRange($ip, $allowedIp)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Check if an IP is within a CIDR range or matches exactly.
     */
    protected function ipInRange(string $ip, string $range): bool
    {
        // Exact match
        if ($ip === $range) {
            return true;
        }

        // CIDR notation
        if (str_contains($range, '/')) {
            [$subnet, $mask] = explode('/', $range);
            $mask = (int) $mask;

            $ipLong = ip2long($ip);
            $subnetLong = ip2long($subnet);

            if ($ipLong === false || $subnetLong === false) {
                return false;
            }

            $maskBits = ~((1 << (32 - $mask)) - 1);

            return ($ipLong & $maskBits) === ($subnetLong & $maskBits);
        }

        return false;
    }
}
