<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'pesapal' => [
        'consumer_key' => env('PESAPAL_CONSUMER_KEY'),
        'consumer_secret' => env('PESAPAL_CONSUMER_SECRET'),
        'base_url' => env('PESAPAL_BASE_URL', 'https://pay.pesapal.com/v3'),
        'ipn_url' => env('PESAPAL_IPN_URL', env('APP_URL') . '/api/v1/payments/callback/pesapal'),
        'callback_url' => env('PESAPAL_CALLBACK_URL', env('APP_URL') . '/pesapal/callback'),
    ],

    'recaptcha' => [
        'site_key' => env('RECAPTCHA_SITE_KEY'),
        'secret_key' => env('RECAPTCHA_SECRET_KEY'),
    ],

    'mpesa' => [
        'consumer_key' => env('SAFARICOM_M_PESA_CONSUMER_KEY'),
        'consumer_secret' => env('SAFARICOM_M_PESA_CONSUMER_SECRET'),
        'base_url' => env('SAFARICOM_M_PESA_BASE_URL', 'https://sandbox.safaricom.co.ke'),
        'shortcode' => env('SAFARICOM_M_PESA_SHORTCODE', '174379'),
        'passkey' => env('SAFARICOM_M_PESA_PASSKEY', ''),
        'callback_url' => env('SAFARICOM_M_PESA_CALLBACK_URL', env('APP_URL') . '/api/v1/payments/callback/mpesa'),
    ],

];
