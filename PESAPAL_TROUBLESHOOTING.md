# Pesapal Payment Troubleshooting Guide

## Issue: Nothing happens when selecting Pesapal payment

If you select Pesapal payment and nothing happens (no redirect, no error), follow these steps:

### 1. Check Environment Variables

Make sure these are set in your `.env` file:

```env
PESAPAL_CONSUMER_KEY=your_consumer_key_here
PESAPAL_CONSUMER_SECRET=your_consumer_secret_here
PESAPAL_BASE_URL=https://pay.pesapal.com/v3
```

**For Testing/Sandbox:**
```env
PESAPAL_BASE_URL=https://cybqa.pesapal.com/pesapalv3
```

### 2. Clear Laravel Cache

After adding/updating environment variables, clear the cache:

```bash
php artisan config:clear
php artisan cache:clear
php artisan route:clear
```

### 3. Check Laravel Logs

Check your Laravel logs for errors:

```bash
tail -f storage/logs/laravel.log
```

Look for errors like:
- "Pesapal: Failed to get access token"
- "Pesapal: Failed to submit order"
- "Pesapal: Exception submitting order"

### 4. Verify Pesapal Credentials

1. Log in to your Pesapal Dashboard
2. Go to "API Credentials" section
3. Verify your Consumer Key and Consumer Secret are correct
4. Make sure your account is activated

### 5. Test Pesapal Connection

You can test if Pesapal is accessible by checking the logs when you try to place an order. The system will log:
- Access token retrieval attempts
- Order submission attempts
- Any errors from Pesapal API

### 6. Check Network/Firewall

Make sure your server can make outbound HTTPS requests to:
- `https://pay.pesapal.com` (Production)
- `https://cybqa.pesapal.com` (Sandbox)

### 7. Verify IPN URL

Make sure your IPN URL is accessible:
- Production: `https://yourdomain.com/api/v1/payments/callback/pesapal`
- The URL should be publicly accessible (not behind a firewall)

### 8. Common Error Messages

**"Pesapal payment gateway is not configured"**
- Solution: Add `PESAPAL_CONSUMER_KEY` and `PESAPAL_CONSUMER_SECRET` to `.env`

**"Unable to connect to payment gateway"**
- Solution: Check your credentials, network connection, and Pesapal service status

**"Failed to initialize payment gateway"**
- Solution: Check Laravel logs for detailed error, verify Pesapal API is responding

### 9. Test with Sandbox

If you're in development, use Pesapal sandbox:

```env
PESAPAL_BASE_URL=https://cybqa.pesapal.com/pesapalv3
PESAPAL_CONSUMER_KEY=your_sandbox_key
PESAPAL_CONSUMER_SECRET=your_sandbox_secret
```

### 10. Check Browser Console

Open browser developer tools (F12) and check:
- Network tab for failed requests
- Console for JavaScript errors
- Check if the form is submitting correctly

## Still Having Issues?

1. Check the Laravel logs: `storage/logs/laravel.log`
2. Verify all environment variables are set correctly
3. Test Pesapal API directly using their documentation
4. Contact Pesapal support if credentials are correct but API calls fail

