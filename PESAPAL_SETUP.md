# Pesapal Payment Integration Setup Guide

## Overview

Pesapal payment gateway has been integrated into your wine shop application. This allows customers to pay using:
- M-Pesa
- Airtel Money
- Visa/Mastercard
- Other payment methods supported by Pesapal

## Prerequisites

1. **Pesapal Business Account**: You need a Pesapal business account
   - Sign up at: https://www.pesapal.com/
   - Complete business verification

2. **API Credentials**: Get your Consumer Key and Consumer Secret
   - Log in to Pesapal Dashboard
   - Navigate to "API Credentials" section
   - Copy your Consumer Key and Consumer Secret

## Configuration Steps

### 1. Environment Variables

Add these to your `.env` file:

```env
# Pesapal Configuration
PESAPAL_CONSUMER_KEY=your_consumer_key_here
PESAPAL_CONSUMER_SECRET=your_consumer_secret_here

# For Sandbox/Testing (optional)
PESAPAL_BASE_URL=https://cybqa.pesapal.com/pesapalv3

# For Production (default)
# PESAPAL_BASE_URL=https://pay.pesapal.com/v3

# IPN and Callback URLs (auto-configured, but you can override)
PESAPAL_IPN_URL=https://yourdomain.com/pesapal/ipn
PESAPAL_CALLBACK_URL=https://yourdomain.com/pesapal/callback
```

### 2. Register IPN (Instant Payment Notification)

1. Log in to your Pesapal Dashboard
2. Go to "IPN Settings" or "Notifications"
3. Register your IPN URL: `https://yourdomain.com/pesapal/ipn`
4. Select notification type: `GET` or `POST` (we support both)
5. Save the IPN ID (you may need this for advanced configurations)

### 3. Update Payment Method in Database

The Pesapal payment method is automatically added via the seeder. If you need to add it manually:

```php
// Run the seeder
php artisan db:seed --class=PaymentMethodSeeder
```

Or manually create it in the admin dashboard:
- Name: Pesapal
- Slug: pesapal
- Type: online_payment
- Active: Yes

## Testing

### Sandbox Testing

1. Use sandbox credentials from Pesapal
2. Set `PESAPAL_BASE_URL=https://cybqa.pesapal.com/pesapalv3` in `.env`
3. Use test phone numbers provided by Pesapal
4. Test the complete payment flow

### Test Cards (Sandbox)

Pesapal provides test card numbers in their sandbox documentation. Use these for testing card payments.

## How It Works

### Payment Flow

1. **Customer selects Pesapal** at checkout
2. **Order is created** with status "Pending" and payment status "Unpaid"
3. **Transaction is created** with status "Pending"
4. **Customer is redirected** to Pesapal payment page
5. **Customer completes payment** on Pesapal
6. **Pesapal sends IPN** to your server
7. **Order and transaction are updated** to "Paid" status
8. **Customer is redirected back** to order confirmation page

### Callback vs IPN

- **Callback**: User redirect after payment (for immediate feedback)
- **IPN**: Server-to-server notification (for reliable payment confirmation)

Both are handled automatically.

## Files Created/Modified

### New Files
- `app/Services/PesapalService.php` - Pesapal API integration service
- `app/Http/Controllers/PesapalController.php` - Handles callbacks and IPN

### Modified Files
- `config/services.php` - Added Pesapal configuration
- `app/Http/Controllers/OrderController.php` - Updated checkout to handle Pesapal
- `app/Http/Requests/Order/CheckoutRequest.php` - Added Pesapal to validation
- `routes/web.php` - Added Pesapal routes
- `database/seeders/PaymentMethodSeeder.php` - Added Pesapal payment method

## Routes

- `GET /pesapal/callback` - User redirect after payment
- `POST /pesapal/ipn` - Instant Payment Notification from Pesapal

## Troubleshooting

### Payment Not Processing

1. **Check API Credentials**: Verify Consumer Key and Secret are correct
2. **Check IPN URL**: Ensure it's registered in Pesapal dashboard
3. **Check Logs**: Check `storage/logs/laravel.log` for errors
4. **Check Network**: Ensure your server can reach Pesapal API

### Common Issues

**Issue**: "Failed to get access token"
- **Solution**: Check Consumer Key and Secret in `.env`

**Issue**: "Order not found" in callback
- **Solution**: Ensure order_number matches Pesapal merchant reference

**Issue**: IPN not received
- **Solution**: 
  - Verify IPN URL is publicly accessible
  - Check Pesapal dashboard IPN settings
  - Check server logs for incoming requests

## Security Notes

1. **Never commit** `.env` file with real credentials
2. **Use HTTPS** for production (required by Pesapal)
3. **Validate IPN** requests (optional - can add IP whitelist)
4. **Encrypt sensitive data** in database (already implemented)

## Support

- Pesapal Documentation: https://developer.pesapal.com/
- Pesapal Support: support@pesapal.com
- PHP Integration Guide: https://developer.pesapal.com/documents/PesaPalIntegrationPHP.pdf

## Next Steps

1. Add your Pesapal credentials to `.env`
2. Register IPN URL in Pesapal dashboard
3. Test in sandbox environment
4. Go live with production credentials

---

**Status**: ✅ Integration Complete - Ready for Configuration

