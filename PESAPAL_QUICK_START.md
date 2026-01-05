# Pesapal Quick Start Guide

## ✅ You're Almost Ready!

You've already added the credentials to `.env`. Here's what you need to do next:

## Step 1: Verify Your .env File

Make sure you have these (you already do!):
```env
PESAPAL_CONSUMER_KEY=your_consumer_key
PESAPAL_CONSUMER_SECRET=your_consumer_secret
```

**Optional** (only if testing in sandbox):
```env
PESAPAL_BASE_URL=https://cybqa.pesapal.com/pesapalv3
```

## Step 2: Make Sure APP_URL is Set

Check your `.env` has:
```env
APP_URL=https://yourdomain.com
```

This is used to generate the IPN and callback URLs automatically.

## Step 3: Run the Seeder

The seeder has been updated to add Pesapal payment method. Run:

```bash
php artisan db:seed --class=PaymentMethodSeeder
```

This will add Pesapal to your payment methods (or update it if it exists).

## Step 4: Register IPN in Pesapal Dashboard

1. Log in to your Pesapal Dashboard
2. Go to "IPN Settings" or "Notifications"
3. Register your IPN URL: `{APP_URL}/pesapal/ipn`
   - Example: `https://yourdomain.com/pesapal/ipn`
4. Select notification type: `GET` or `POST` (we support both)

## Step 5: Test It!

1. Go to your checkout page
2. Select "Pesapal" as payment method
3. Complete checkout
4. You should be redirected to Pesapal payment page
5. Complete payment
6. You'll be redirected back to your order confirmation

## That's It! 🎉

You're all set. The integration is complete and ready to use.

## Troubleshooting

### Pesapal option not showing in checkout?
- Run the seeder: `php artisan db:seed --class=PaymentMethodSeeder`
- Check payment method is active in admin dashboard

### Payment not redirecting?
- Check your credentials are correct
- Check `APP_URL` is set correctly
- Check logs: `storage/logs/laravel.log`

### IPN not working?
- Verify IPN URL is registered in Pesapal dashboard
- Check your server is accessible from internet
- Check logs for IPN requests

---

**You're ready to go!** Just run the seeder and register the IPN URL. ✅

