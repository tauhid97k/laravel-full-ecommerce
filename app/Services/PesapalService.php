<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class PesapalService
{
    private string $consumerKey;
    private string $consumerSecret;
    private string $baseUrl;
    private ?string $accessToken = null;

    public function __construct()
    {
        $this->consumerKey = config('services.pesapal.consumer_key', '');
        $this->consumerSecret = config('services.pesapal.consumer_secret', '');
        $this->baseUrl = config('services.pesapal.base_url', 'https://pay.pesapal.com/v3');
    }

    /**
     * Get access token from Pesapal
     */
    public function getAccessToken(): ?string
    {
        if ($this->accessToken) {
            return $this->accessToken;
        }

        try {
            $response = Http::withHeaders([
                'Accept' => 'application/json',
                'Content-Type' => 'application/json',
            ])->post("{$this->baseUrl}/api/Auth/RequestToken", [
                'consumer_key' => $this->consumerKey,
                'consumer_secret' => $this->consumerSecret,
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $this->accessToken = $data['token'] ?? null;
                if ($this->accessToken) {
                    Log::info('Pesapal: Access token obtained successfully');
                } else {
                    Log::warning('Pesapal: Access token response successful but no token in response', [
                        'response_data' => $data,
                    ]);
                }
                return $this->accessToken;
            }

            Log::error('Pesapal: Failed to get access token', [
                'status' => $response->status(),
                'response_body' => $response->body(),
                'response_json' => $response->json(),
                'base_url' => $this->baseUrl,
                'has_consumer_key' => !empty($this->consumerKey),
                'has_consumer_secret' => !empty($this->consumerSecret),
            ]);

            return null;
        } catch (\Exception $e) {
            Log::error('Pesapal: Exception getting access token', [
                'error' => $e->getMessage(),
            ]);
            return null;
        }
    }

    /**
     * Register IPN (Instant Payment Notification) URL
     */
    public function registerIPN(string $ipnUrl, string $ipnNotificationType = 'GET'): ?string
    {
        $token = $this->getAccessToken();
        if (!$token) {
            return null;
        }

        try {
            $response = Http::withToken($token)
                ->post("{$this->baseUrl}/api/URLSetup/RegisterIPN", [
                    'url' => $ipnUrl,
                    'ipn_notification_type' => $ipnNotificationType,
                ]);

            if ($response->successful()) {
                $data = $response->json();
                return $data['ipn_id'] ?? null;
            }

            Log::error('Pesapal: Failed to register IPN', [
                'status' => $response->status(),
                'response' => $response->body(),
            ]);

            return null;
        } catch (\Exception $e) {
            Log::error('Pesapal: Exception registering IPN', [
                'error' => $e->getMessage(),
            ]);
            return null;
        }
    }

    /**
     * Submit order to Pesapal and get payment URL
     */
    public function submitOrder(array $orderData): ?string
    {
        $token = $this->getAccessToken();
        if (!$token) {
            Log::error('Pesapal: No access token available for order submission');
            return null;
        }

        try {
            $response = Http::withToken($token)
                ->acceptJson()
                ->post("{$this->baseUrl}/api/Transactions/SubmitOrderRequest", $orderData);

            if ($response->successful()) {
                $data = $response->json();
                $redirectUrl = $data['redirect_url'] ?? null;
                
                if ($redirectUrl) {
                    Log::info('Pesapal: Order submitted successfully', [
                        'redirect_url' => $redirectUrl,
                        'order_id' => $orderData['id'] ?? null,
                    ]);
                } else {
                    Log::warning('Pesapal: Order submitted but no redirect URL in response', [
                        'response' => $data,
                        'order_id' => $orderData['id'] ?? null,
                    ]);
                }
                
                return $redirectUrl;
            }

            Log::error('Pesapal: Failed to submit order', [
                'status' => $response->status(),
                'response' => $response->body(),
                'response_json' => $response->json(),
                'order_id' => $orderData['id'] ?? null,
            ]);

            return null;
        } catch (\Exception $e) {
            Log::error('Pesapal: Exception submitting order', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'order_id' => $orderData['id'] ?? null,
            ]);
            return null;
        }
    }

    /**
     * Get transaction status
     */
    public function getTransactionStatus(string $orderTrackingId): ?array
    {
        $token = $this->getAccessToken();
        if (!$token) {
            return null;
        }

        try {
            $response = Http::withToken($token)
                ->get("{$this->baseUrl}/api/Transactions/GetTransactionStatus", [
                    'orderTrackingId' => $orderTrackingId,
                ]);

            if ($response->successful()) {
                return $response->json();
            }

            Log::error('Pesapal: Failed to get transaction status', [
                'status' => $response->status(),
                'response' => $response->body(),
                'order_tracking_id' => $orderTrackingId,
            ]);

            return null;
        } catch (\Exception $e) {
            Log::error('Pesapal: Exception getting transaction status', [
                'error' => $e->getMessage(),
                'order_tracking_id' => $orderTrackingId,
            ]);
            return null;
        }
    }

    /**
     * Prepare order data for Pesapal submission
     */
    public function prepareOrderData(
        string $orderId,
        float $amount,
        string $currency,
        string $description,
        string $callbackUrl,
        string $cancelUrl,
        string $notificationId,
        array $customerData
    ): array {
        return [
            'id' => $orderId,
            'currency' => $currency,
            'amount' => $amount,
            'description' => $description,
            'callback_url' => $callbackUrl,
            'notification_id' => $notificationId,
            'billing_address' => [
                'email_address' => $customerData['email'] ?? '',
                'phone_number' => $customerData['phone'] ?? '',
                'country_code' => $customerData['country_code'] ?? 'KE',
                'first_name' => $customerData['first_name'] ?? '',
                'middle_name' => $customerData['middle_name'] ?? '',
                'last_name' => $customerData['last_name'] ?? '',
                'line_1' => $customerData['address'] ?? '',
                'line_2' => $customerData['apartment'] ?? '',
                'city' => $customerData['city'] ?? '',
                'state' => $customerData['state'] ?? '',
                'postal_code' => $customerData['postcode'] ?? '',
            ],
        ];
    }
}

