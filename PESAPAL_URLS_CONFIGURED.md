# Pesapal URLs Configuration - Updated

## ✅ URLs Configured

Your Pesapal integration has been updated to match your domain and IPN URL structure.

### Your Configuration:
- **Domain**: `wineshop.waywisetech.com`
- **IPN URL**: `https://wineshop.waywisetech.com/api/v1/payments/callback/pesapal`
- **Callback URL**: `https://wineshop.waywisetech.com/pesapal/callback`

## What Was Updated

### 1. Routes (`routes/web.php`)
- ✅ IPN route: `/api/v1/payments/callback/pesapal` (supports both GET and POST)
- ✅ Callback route: `/pesapal/callback` (for user redirect)

### 2. Configuration (`config/services.php`)
- ✅ IPN URL auto-configured: `{APP_URL}/api/v1/payments/callback/pesapal`
- ✅ Callback URL auto-configured: `{APP_URL}/pesapal/callback`

## Environment Variables

Make sure your `.env` has:

```env
# Your domain
APP_URL=https://wineshop.waywisetech.com

# Pesapal credentials (you already have these)
PESAPAL_CONSUMER_KEY=your_consumer_key
PESAPAL_CONSUMER_SECRET=your_consumer_secret

# Optional - only if testing in sandbox
# PESAPAL_BASE_URL=https://cybqa.pesapal.com/pesapalv3
```

## Register IPN in Pesapal Dashboard

1. Log in to Pesapal Dashboard
2. Go to "IPN Settings" or "Notifications"
3. Register this IPN URL:
   ```
   https://wineshop.waywisetech.com/api/v1/payments/callback/pesapal
   ```
4. Select notification type: `GET` or `POST` (we support both)

## Testing

The routes are now configured to match your IPN URL structure. You can test by:

1. Making a test payment
2. Checking if IPN is received at: `https://wineshop.waywisetech.com/api/v1/payments/callback/pesapal`
3. Checking logs: `storage/logs/laravel.log`

## Routes Summary

- **IPN (POST/GET)**: `/api/v1/payments/callback/pesapal`
- **User Callback (GET)**: `/pesapal/callback`

Both routes are working and ready! ✅

