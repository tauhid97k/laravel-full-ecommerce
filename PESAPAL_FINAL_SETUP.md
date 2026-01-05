# ✅ Pesapal Integration - Final Setup

## Your Configuration

- **Domain**: `wineshop.waywisetech.com`
- **IPN URL**: `https://wineshop.waywisetech.com/api/v1/payments/callback/pesapal`
- **Callback URL**: `https://wineshop.waywisetech.com/pesapal/callback`

## ✅ What's Been Configured

1. **Routes Updated**:
   - ✅ IPN Route: `/api/v1/payments/callback/pesapal` (GET & POST)
   - ✅ Callback Route: `/pesapal/callback` (GET)
   - ✅ CSRF excluded for IPN route (required for external webhooks)

2. **Configuration Updated**:
   - ✅ IPN URL auto-configured from `APP_URL`
   - ✅ Callback URL auto-configured from `APP_URL`

3. **Environment Variables**:
   - ✅ You have `PESAPAL_CONSUMER_KEY` and `PESAPAL_CONSUMER_SECRET`
   - ✅ Make sure `APP_URL=https://wineshop.waywisetech.com`

## Final Steps

### 1. Verify APP_URL in .env

Make sure you have:
```env
APP_URL=https://wineshop.waywisetech.com
```

### 2. Register IPN in Pesapal Dashboard

1. Log in to Pesapal Dashboard
2. Go to "IPN Settings" or "Notifications"
3. Register this exact URL:
   ```
   https://wineshop.waywisetech.com/api/v1/payments/callback/pesapal
   ```
4. Select notification type: `GET` or `POST` (we support both)

### 3. Test the Integration

1. Go to checkout page
2. Select "Pesapal" as payment method
3. Complete checkout
4. You'll be redirected to Pesapal
5. Complete payment
6. You'll be redirected back to order confirmation

## Routes Summary

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/v1/payments/callback/pesapal` | POST/GET | IPN (Instant Payment Notification) |
| `/pesapal/callback` | GET | User redirect after payment |

## Security

- ✅ IPN route excluded from CSRF (required for webhooks)
- ✅ IPN handler validates payment status with Pesapal API
- ✅ All sensitive data encrypted in database

## Testing

### Check if IPN is working:
1. Make a test payment
2. Check `storage/logs/laravel.log` for IPN requests
3. Verify order status updates to "Paid"

### Common Issues:

**IPN not received?**
- Verify URL is registered in Pesapal dashboard
- Check server is accessible from internet
- Check logs for incoming requests

**Payment not updating?**
- Check Pesapal credentials are correct
- Verify IPN URL matches exactly
- Check transaction status in Pesapal dashboard

---

**Status**: ✅ **Ready to Use!**

Just register the IPN URL in Pesapal dashboard and you're good to go!

