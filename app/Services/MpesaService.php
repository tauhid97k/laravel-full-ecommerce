<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MpesaService
{
    private string $consumerKey;
    private string $consumerSecret;
    private string $baseUrl;
    private string $shortcode;
    private string $passkey;
    private string $callbackUrl;

    public function __construct()
    {
        $this->consumerKey = config('services.mpesa.consumer_key', '');
        $this->consumerSecret = config('services.mpesa.consumer_secret', '');
        $this->baseUrl = rtrim(config('services.mpesa.base_url', 'https://sandbox.safaricom.co.ke'), '/');
        $this->shortcode = config('services.mpesa.shortcode', '174379');
        $this->passkey = config('services.mpesa.passkey', '');
        $this->callbackUrl = config('services.mpesa.callback_url', '');
    }

    /**
     * Get OAuth access token from Safaricom Daraja API.
     */
    private function getAccessToken(): string
    {
        $response = Http::withBasicAuth($this->consumerKey, $this->consumerSecret)
            ->get("{$this->baseUrl}/oauth/v1/generate?grant_type=client_credentials");

        if (!$response->successful()) {
            Log::error('M-Pesa: Failed to get access token', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);
            throw new \Exception('Failed to authenticate with M-Pesa API.');
        }

        $token = $response->json('access_token');
        if (!$token) {
            throw new \Exception('M-Pesa API returned empty access token.');
        }

        return $token;
    }

    /**
     * Generate the password for STK Push (Base64 of Shortcode+Passkey+Timestamp).
     */
    private function generatePassword(string $timestamp): string
    {
        return base64_encode($this->shortcode . $this->passkey . $timestamp);
    }

    /**
     * Initiate STK Push to customer's phone.
     */
    public function stkPush(string $phone, int $amount, string $reference, string $description): array
    {
        $formattedPhone = $this->formatPhone($phone);
        $amountInKsh = max(1, (int) round($amount / 100));
        $timestamp = now()->format('YmdHis');
        $password = $this->generatePassword($timestamp);

        Log::info('M-Pesa STK Push initiated', [
            'phone' => $formattedPhone,
            'amount' => $amountInKsh,
            'reference' => $reference,
        ]);

        if (empty($this->consumerKey) || empty($this->consumerSecret)) {
            throw new \Exception('M-Pesa credentials not configured.');
        }
        if (empty($this->passkey)) {
            throw new \Exception('M-Pesa passkey not configured.');
        }

        $accessToken = $this->getAccessToken();

        $response = Http::withToken($accessToken)
            ->post("{$this->baseUrl}/mpesa/stkpush/v1/processrequest", [
                'BusinessShortCode' => $this->shortcode,
                'Password' => $password,
                'Timestamp' => $timestamp,
                'TransactionType' => 'CustomerPayBillOnline',
                'Amount' => $amountInKsh,
                'PartyA' => $formattedPhone,
                'PartyB' => $this->shortcode,
                'PhoneNumber' => $formattedPhone,
                'CallBackURL' => $this->callbackUrl,
                'AccountReference' => substr($reference, 0, 12),
                'TransactionDesc' => substr($description, 0, 13),
            ]);

        $result = $response->json();

        Log::info('M-Pesa STK Push response', ['response' => $result]);

        if (!$response->successful() || isset($result['errorCode'])) {
            $errorMsg = $result['errorMessage'] ?? $result['errorCode'] ?? 'Unknown M-Pesa error';
            throw new \Exception("M-Pesa Error: {$errorMsg}");
        }

        $responseCode = $result['ResponseCode'] ?? null;
        if ($responseCode !== '0') {
            throw new \Exception('M-Pesa STK Push failed: ' . ($result['ResponseDescription'] ?? 'Unknown error'));
        }

        return [
            'success' => true,
            'checkout_request_id' => $result['CheckoutRequestID'] ?? null,
            'merchant_request_id' => $result['MerchantRequestID'] ?? null,
            'response_code' => $responseCode,
            'response_description' => $result['ResponseDescription'] ?? null,
            'raw_response' => $result,
        ];
    }

    /**
     * Query STK Push transaction status.
     */
    public function queryStatus(string $checkoutRequestId): array
    {
        $timestamp = now()->format('YmdHis');
        $password = $this->generatePassword($timestamp);
        $accessToken = $this->getAccessToken();

        Log::info('M-Pesa query status', ['checkout_request_id' => $checkoutRequestId]);

        $response = Http::withToken($accessToken)
            ->post("{$this->baseUrl}/mpesa/stkpushquery/v1/query", [
                'BusinessShortCode' => $this->shortcode,
                'Password' => $password,
                'Timestamp' => $timestamp,
                'CheckoutRequestID' => $checkoutRequestId,
            ]);

        $result = $response->json();

        Log::info('M-Pesa query response', ['response' => $result]);

        return [
            'success' => ($result['ResultCode'] ?? null) === '0',
            'result_code' => $result['ResultCode'] ?? null,
            'result_description' => $result['ResultDesc'] ?? null,
            'raw_response' => $result,
        ];
    }

    /**
     * Format phone number to 254... format required by Safaricom
     *
     * @param string $phone Phone number in any format
     * @return string Formatted phone number (2547... or 2541...)
     */
    public function formatPhone(string $phone): string
    {
        // Remove all non-digits
        $phone = preg_replace('/[^0-9]/', '', $phone);

        // Remove leading + if present
        $phone = ltrim($phone, '+');

        // If starts with 0, replace with 254
        if (str_starts_with($phone, '0')) {
            $phone = '254' . substr($phone, 1);
        }

        // If starts with 7, 1, or 9 (Kenya mobile), prepend 254
        if (strlen($phone) === 9 && (str_starts_with($phone, '7') || str_starts_with($phone, '1') || str_starts_with($phone, '9'))) {
            $phone = '254' . $phone;
        }

        // If already starts with 254, keep as is
        if (str_starts_with($phone, '254')) {
            return $phone;
        }

        // If starts with 2547, 2541, or 2549, it's valid
        if (str_starts_with($phone, '2547') || str_starts_with($phone, '2541') || str_starts_with($phone, '2549')) {
            return $phone;
        }

        Log::warning('Phone number format unexpected', [
            'original' => $phone,
            'formatted' => $phone,
        ]);

        return $phone;
    }

    /**
     * Validate phone number is in correct format
     *
     * @param string $phone Phone number to validate
     * @return bool True if valid
     */
    public function isValidPhone(string $phone): bool
    {
        $formatted = $this->formatPhone($phone);

        // Must be 12 digits starting with 254 and a valid Kenya mobile prefix
        return preg_match('/^254[719]\d{8}$/', $formatted) === 1;
    }

    /**
     * Process STK callback from Safaricom
     *
     * @param array $callbackData The callback payload
     * @return array Processed result
     */
    public function processCallback(array $callbackData): array
    {
        Log::info('M-Pesa callback received', [
            'data' => $callbackData,
        ]);

        $stkCallback = $callbackData['Body']['stkCallback'] ?? null;

        if (!$stkCallback) {
            Log::error('Invalid M-Pesa callback format');
            return [
                'success' => false,
                'error' => 'Invalid callback format',
            ];
        }

        $resultCode = $stkCallback['ResultCode'] ?? null;
        $resultDesc = $stkCallback['ResultDesc'] ?? 'Unknown result';
        $checkoutRequestId = $stkCallback['CheckoutRequestID'] ?? null;
        $merchantRequestId = $stkCallback['MerchantRequestID'] ?? null;

        // Extract metadata if available
        $metadata = $stkCallback['CallbackMetadata']['Item'] ?? [];
        $transactionDetails = [];
        foreach ($metadata as $item) {
            $transactionDetails[$item['Name']] = $item['Value'] ?? null;
        }

        $mpesaReceiptNumber = $transactionDetails['MpesaReceiptNumber'] ?? null;
        $transactionDate = $transactionDetails['TransactionDate'] ?? null;
        $phoneNumber = $transactionDetails['PhoneNumber'] ?? null;
        $amount = $transactionDetails['Amount'] ?? null;

        $isSuccess = $resultCode === 0 || $resultCode === '0';

        Log::info('M-Pesa callback processed', [
            'checkout_request_id' => $checkoutRequestId,
            'result_code' => $resultCode,
            'result_desc' => $resultDesc,
            'success' => $isSuccess,
            'receipt_number' => $mpesaReceiptNumber,
        ]);

        return [
            'success' => $isSuccess,
            'result_code' => $resultCode,
            'result_description' => $resultDesc,
            'checkout_request_id' => $checkoutRequestId,
            'merchant_request_id' => $merchantRequestId,
            'receipt_number' => $mpesaReceiptNumber,
            'transaction_date' => $transactionDate,
            'phone_number' => $phoneNumber,
            'amount' => $amount,
            'raw_callback' => $callbackData,
        ];
    }
}
