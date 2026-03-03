<x-mail::message>
<div style="text-align: center; margin-bottom: 10px;">
<span style="display: inline-block; background-color: #fef3c7; color: #92400e; padding: 8px 20px; border-radius: 25px; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">🎁 Gift Card</span>
</div>

# You've Received a Gift Card!

**{{ $senderName }}** has sent you a gift card worth **{{ $giftCard->formatted_original_amount }}**!

@if($giftCard->gift_message)
<div style="background: linear-gradient(135deg, #faf7f5 0%, #f5f0ed 100%); border-radius: 12px; padding: 24px; margin: 24px 0; border-left: 4px solid #722F37;">
<p style="margin: 0 0 8px; color: #888; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">Personal Message</p>
<p style="margin: 0; color: #333; font-size: 16px; font-style: italic; line-height: 1.6;">"{{ $giftCard->gift_message }}"</p>
</div>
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
<tr>
<td style="padding: 8px 0; color: #666; font-size: 14px;">Valid Until</td>
<td align="right" style="padding: 8px 0; color: #333; font-size: 14px; font-weight: 600;">{{ $giftCard->expires_at?->format('M j, Y') ?? 'No expiry' }}</td>
</tr>
</table>
</div>

## How to Use Your Gift Card

1. **Click the button below** to claim your gift card
2. **Sign in or create an account** using this email address
3. **Start shopping!** Your gift card will be automatically available at checkout

<x-mail::button :url="$claimUrl">
Claim Your Gift Card
</x-mail::button>

<p style="text-align: center; color: #888; font-size: 13px; margin-top: 20px;">
This gift card can be used for any purchase on our store. It cannot be exchanged for cash.
</p>

<p style="text-align: center; color: #888; font-size: 12px; margin-top: 10px;">
If the button doesn't work, copy and paste this link into your browser:<br>
<span style="color: #722F37; word-break: break-all;">{{ $claimUrl }}</span>
</p>

Enjoy your gift!<br>
**{{ config('app.name') }} Team**
</x-mail::message>
