# Pesapal Environment Variables Checklist

## ✅ Required Variables (Minimum)

You need these two in your `.env`:

```env
PESAPAL_CONSUMER_KEY=your_consumer_key_here
PESAPAL_CONSUMER_SECRET=your_consumer_secret_here
```

**You already have these! ✅**

## 🔧 Optional but Recommended

These are **auto-configured** but you can override them if needed:

### 1. **PESAPAL_BASE_URL** (Optional)
- **Default**: `https://pay.pesapal.com/v3` (Production)
- **For Testing**: `https://cybqa.pesapal.com/pesapalv3` (Sandbox)

**Add this only if:**
- You want to test in sandbox first
- You need to use a different Pesapal environment

```env
# For testing (sandbox)
PESAPAL_BASE_URL=https://cybqa.pesapal.com/pesapalv3

# For production (default, no need to add)
# PESAPAL_BASE_URL=https://pay.pesapal.com/v3
```

### 2. **PESAPAL_IPN_URL** (Auto-configured)
- **Default**: `{APP_URL}/pesapal/ipn`
- **Only add if**: Your IPN URL is different from default

```env
# Only if different from default
PESAPAL_IPN_URL=https://yourdomain.com/pesapal/ipn
```

### 3. **PESAPAL_CALLBACK_URL** (Auto-configured)
- **Default**: `{APP_URL}/pesapal/callback`
- **Only add if**: Your callback URL is different from default

```env
# Only if different from default
PESAPAL_CALLBACK_URL=https://yourdomain.com/pesapal/callback
```

## 📋 Complete .env Setup

### Minimum Setup (What you have):
```env
PESAPAL_CONSUMER_KEY=your_key
PESAPAL_CONSUMER_SECRET=your_secret
```

### Recommended for Testing:
```env
PESAPAL_CONSUMER_KEY=your_sandbox_key
PESAPAL_CONSUMER_SECRET=your_sandbox_secret
PESAPAL_BASE_URL=https://cybqa.pesapal.com/pesapalv3
```

### Production Setup:
```env
PESAPAL_CONSUMER_KEY=your_production_key
PESAPAL_CONSUMER_SECRET=your_production_secret
# PESAPAL_BASE_URL defaults to production, no need to add
```

## ✅ Important: APP_URL Must Be Set

Make sure you have `APP_URL` in your `.env`:

```env
APP_URL=https://yourdomain.com
```

This is used to auto-generate the IPN and callback URLs.

## 🚀 Next Steps

1. ✅ **You have the credentials** - Good!
2. **Clear config cache** (if you just added them):
   ```bash
   php artisan config:clear
   ```
3. **Run the seeder** to add Pesapal payment method:
   ```bash
   php artisan db:seed --class=PaymentMethodSeeder
   ```
4. **Register IPN** in Pesapal Dashboard:
   - URL: `{APP_URL}/pesapal/ipn`
   - Example: `https://yourdomain.com/pesapal/ipn`
5. **Test it!** Try a checkout with Pesapal selected

## 🧪 Testing

If you want to test first, add this to `.env`:
```env
PESAPAL_BASE_URL=https://cybqa.pesapal.com/pesapalv3
```

Then use sandbox credentials from Pesapal.

---

**Summary**: You only need the 2 credentials you already have! Everything else is optional or auto-configured. ✅

