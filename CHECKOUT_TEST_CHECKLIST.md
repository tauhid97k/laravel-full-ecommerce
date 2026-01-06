# Checkout Process Test Checklist

## ✅ Issues Fixed

1. **Phone Validation** - Removed Kenyan phone regex, now accepts any phone number format (max 20 chars)
2. **Terms Accepted** - Fixed using `transform` to ensure `terms_accepted` is always set correctly
3. **Pesapal Payment Option** - Added as a separate payment method option
4. **Postcode Validation** - Increased max length from 10 to 20 characters
5. **Form Submission** - Fixed to properly send all data including `terms_accepted`

## Test Checklist

### 1. Form Validation Tests

#### Phone Number
- [ ] Test with `+254207645938` (should work)
- [ ] Test with `0712345678` (should work)
- [ ] Test with `254712345678` (should work)
- [ ] Test with international format `+1234567890` (should work)
- [ ] Test with empty phone (should show error)
- [ ] Test with phone > 20 characters (should show error)

#### Required Fields
- [ ] Email - empty (should show error)
- [ ] Email - invalid format (should show error)
- [ ] First name - empty (should show error)
- [ ] Last name - empty (should show error)
- [ ] House number - empty (should show error)
- [ ] City - empty (should show error)
- [ ] Country - should default to "Kenya"

#### Optional Fields
- [ ] Postcode - should accept up to 20 characters
- [ ] State - optional
- [ ] Apartment - optional
- [ ] Order notes - optional

#### Terms & Conditions
- [ ] Checkbox unchecked - "Place Order" button should be disabled
- [ ] Checkbox checked - should submit successfully
- [ ] Should not show "terms_accepted" error when checkbox is checked

### 2. Payment Methods

- [ ] M-Pesa option - selectable and works
- [ ] Pesapal option - selectable and works (NEW)
- [ ] Credit Card option - selectable and works
- [ ] Only one payment method can be selected at a time

### 3. Shipping Methods

- [ ] Free delivery - selectable
- [ ] Store pickup - selectable
- [ ] Flat rate - selectable
- [ ] Countrywide - selectable
- [ ] Shipping cost updates correctly in cart summary

### 4. Guest Checkout Flow

- [ ] Guest can fill form without login
- [ ] Guest checkout creates account automatically
- [ ] If email exists, logs in existing user
- [ ] Cart transfers from guest to user account
- [ ] Order is created successfully

### 5. Authenticated User Flow

- [ ] User email pre-filled
- [ ] User name pre-filled (first/last name split)
- [ ] Can update all fields
- [ ] Order is created successfully

### 6. Order Processing

- [ ] Order created with correct details
- [ ] Order items created correctly
- [ ] Stock decremented
- [ ] Transaction created
- [ ] Cart cleared after successful order (non-Pesapal)
- [ ] Redirect to orders page after success

### 7. Pesapal Payment Flow

- [ ] Select Pesapal payment method
- [ ] Submit order
- [ ] Order created in database
- [ ] Redirected to Pesapal payment page
- [ ] Cart NOT cleared (will be cleared after payment)

### 8. Error Handling

- [ ] Empty cart - shows error
- [ ] Product out of stock - shows error
- [ ] Product no longer available - shows error
- [ ] Validation errors display correctly
- [ ] Network errors handled gracefully

### 9. UI/UX

- [ ] Form is responsive
- [ ] Error messages display in red below fields
- [ ] "Place Order" button shows "Placing Order..." when processing
- [ ] Button disabled during processing
- [ ] Button disabled when age checkbox unchecked
- [ ] Cart summary shows correct totals
- [ ] Shipping cost updates when method changes

## Common Issues to Watch For

1. **Terms Accepted Error**
   - ✅ Fixed: Using `transform` to ensure value is sent
   - If still occurs: Check browser console for form data

2. **Phone Validation Error**
   - ✅ Fixed: Removed regex validation
   - If still occurs: Clear browser cache and Laravel cache

3. **Form Not Submitting**
   - Check browser console for errors
   - Verify all required fields are filled
   - Check network tab for request/response

4. **Pesapal Not Working**
   - Verify `.env` has `PESAPAL_CONSUMER_KEY` and `PESAPAL_CONSUMER_SECRET`
   - Check IPN URL is registered in Pesapal dashboard
   - Check Laravel logs for errors

## Quick Test Commands

```bash
# Clear all caches
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear

# Check validation rules
php artisan route:list | grep checkout
```

## Expected Behavior

1. **Form Submission**
   - All required fields validated
   - `terms_accepted` automatically set to `true` when `age_confirmed` is checked
   - Form data sent correctly to backend

2. **Backend Processing**
   - Validation passes
   - Order created
   - Transaction created
   - Stock updated
   - Cart cleared (or kept for Pesapal)

3. **Redirect**
   - Non-Pesapal: Redirect to orders page with success message
   - Pesapal: Redirect to Pesapal payment page

## Notes

- Phone validation now accepts ANY format (max 20 characters)
- Terms accepted is automatically set when age checkbox is checked
- Pesapal is now a separate payment option
- All validation errors should display clearly to user

