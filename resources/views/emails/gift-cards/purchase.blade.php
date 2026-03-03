<x-mail::message>
<div style="text-align: center; margin-bottom: 10px;">
<span style="display: inline-block; background-color: #e6f4ea; color: #1e7e34; padding: 8px 20px; border-radius: 25px; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">✓ Purchase Confirmed</span>
</div>

@if($giftCard->is_gift)
# Your Gift Card Has Been Sent!

Great news! Your gift card worth **{{ $giftCard->formatted_original_amount }}** has been sent to **{{ $giftCard->recipient_email }}**.

@if($giftCard->gift_message)
<div style="background: linear-gradient(135deg, #faf7f5 0%, #f5f0ed 100%); border-radius: 12px; padding: 24px; margin: 24px 0; border-left: 4px solid #722F37;">
<p style="margin: 0 0 8px; color: #888; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">Your Message</p>
<p style="margin: 0; color: #333; font-size: 16px; font-style: italic; line-height: 1.6;">"{{ $giftCard->gift_message }}"</p>
</div>
@endif

The recipient will receive an email with instructions on how to claim and use their gift card.

@else
# Your Gift Card is Ready!

Your gift card worth **{{ $giftCard->formatted_original_amount }}** has been added to your account and is ready to use.
@endif

<div style="background: linear-gradient(135deg, #722F37 0%, #A42062 100%); border-radius: 16px; padding: 32px; margin: 24px 0; text-align: center;">
<p style="margin: 0 0 8px; color: rgba(255,255,255,0.8); font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">Gift Card Value</p>
<p style="margin: 0; color: #fff; font-size: 36px; font-weight: 700;">{{ $giftCard->formatted_original_amount }}</p>
</div>

<div style="background-color: #faf7f5; border-radius: 10px; padding: 20px; margin: 20px 0;">
<table width="100%" cellpadding="0" cellspacing="0">
<tr>
<td style="padding: 8px 0; color: #666; font-size: 14px;">Gift Card Code</td>
<td align="right" style="padding: 8px 0; color: #722F37; font-size: 16px; font-weight: 700; font-family: monospace;">{{ $giftCard->code }}</td>
</tr>
@if($giftCard->is_gift)
<tr>
<td style="padding: 8px 0; color: #666; font-size: 14px;">Recipient</td>
<td align="right" style="padding: 8px 0; color: #333; font-size: 14px;">{{ $giftCard->recipient_email }}</td>
</tr>
@endif
<tr>
<td style="padding: 8px 0; color: #666; font-size: 14px;">Valid Until</td>
<td align="right" style="padding: 8px 0; color: #333; font-size: 14px; font-weight: 600;">{{ $giftCard->expires_at?->format('M j, Y') ?? 'No expiry' }}</td>
</tr>
</table>
</div>

@if($giftCard->is_gift)
## What Happens Next?

1. The recipient will receive an email at **{{ $giftCard->recipient_email }}**
2. They'll click the claim link to add the gift card to their account
3. They can use it for any purchase on our store

<p style="text-align: center; color: #888; font-size: 13px; margin-top: 20px;">
You can resend the claim email anytime from your account if needed.
</p>
@else
## How to Use Your Gift Card

Your gift card is already linked to your account and will be automatically available at checkout. Simply select it as a payment method when placing your next order!
@endif

<x-mail::button :url="$viewUrl">
View Gift Card Details
</x-mail::button>

Thank you for your purchase!<br>
**{{ config('app.name') }} Team**
</x-mail::message>
