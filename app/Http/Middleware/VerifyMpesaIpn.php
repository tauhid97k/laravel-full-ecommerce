<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class VerifyMpesaIpn
{
    /**
     * Known Safaricom M-Pesa IPN IP addresses.
     * Update these based on Safaricom's documentation.
     *
     * @var array<string>
     */
    protected array $allowedIps = [
        // Safaricom Production IPs (verify with Safaricom support)
        '196.201.214.0/24',  // Safaricom range
        '41.90.0.0/16',      // Safaricom Kenya range
        '102.0.0.0/8',       // Kenya ISP range
    ];

    /**
     * Verify the IPN request is from Safaricom M-Pesa.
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
        $envIps = env('MPESA_ALLOWED_IPS', '');
        if (!empty($envIps)) {
            $this->allowedIps = array_merge(
                $this->allowedIps,
                array_map('trim', explode(',', $envIps))
            );
        }

        $clientIp = $request->ip();

        // Check if IP is in allowed list
        if (!$this->isIpAllowed($clientIp)) {
            Log::warning('M-Pesa IPN: Unauthorized IP attempted access', [
                'ip' => $clientIp,
                'request' => $request->all(),
                'user_agent' => $request->userAgent(),
            ]);

            return response()->json([
                'ResultCode' => 1,
                'ResultDesc' => 'Unauthorized',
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
