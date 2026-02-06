<x-mail::message>
<div style="text-align: center; margin-bottom: 10px;">
<span style="display: inline-block; background-color: #e6f4ea; color: #1e7e34; padding: 8px 20px; border-radius: 25px; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">✓ Order Confirmed</span>
</div>

# Thank You for Your Order!

We're delighted to confirm that your order has been received and is being processed with care.

<div style="background: linear-gradient(135deg, #faf7f5 0%, #f5f0ed 100%); border-radius: 12px; padding: 24px; margin: 24px 0;">
<table width="100%" cellpadding="0" cellspacing="0">
<tr>
<td style="padding: 8px 0;">
<span style="color: #888; font-size: 13px;">Order Number</span><br>
<span style="color: #722F37; font-size: 18px; font-weight: 700;">{{ $order->order_number }}</span>
</td>
<td align="right" style="padding: 8px 0;">
<span style="color: #888; font-size: 13px;">Order Date</span><br>
<span style="color: #333; font-size: 15px; font-weight: 600;">{{ $order->created_at->format('M j, Y') }}</span>
</td>
</tr>
</table>
</div>

## Items Ordered

<x-mail::table>
| Product | Qty | Price |
|:--------|:---:|------:|
@foreach($order->items as $item)
| {{ $item->product_name }} | {{ $item->quantity }} | {{ $item->formatted_total }} |
@endforeach
</x-mail::table>

<div style="background-color: #faf7f5; border-radius: 10px; padding: 20px; margin: 20px 0;">
<table width="100%" cellpadding="0" cellspacing="0">
<tr>
<td style="padding: 6px 0; color: #666; font-size: 14px;">Subtotal</td>
<td align="right" style="padding: 6px 0; color: #333; font-size: 14px;">{{ $order->formatted_subtotal }}</td>
</tr>
<tr>
<td style="padding: 6px 0; color: #666; font-size: 14px;">Shipping</td>
<td align="right" style="padding: 6px 0; color: #333; font-size: 14px;">{{ $order->formatted_shipping_cost }}</td>
</tr>
<tr>
<td colspan="2" style="border-top: 2px solid #e8e0e0; padding-top: 12px; margin-top: 8px;"></td>
</tr>
<tr>
<td style="padding: 6px 0; color: #722F37; font-size: 18px; font-weight: 700;">Total</td>
<td align="right" style="padding: 6px 0; color: #722F37; font-size: 18px; font-weight: 700;">{{ $order->formatted_total }}</td>
</tr>
</table>
</div>

## Delivery Address

<div style="background-color: #fff; border: 1px solid #f0e6e6; border-radius: 10px; padding: 20px; margin: 16px 0;">
<p style="margin: 0 0 8px; font-weight: 600; color: #333;">{{ $order->shipping_name }}</p>
<p style="margin: 0 0 4px; color: #666; font-size: 14px;">📞 {{ $order->shipping_phone }}</p>
<p style="margin: 0; color: #666; font-size: 14px;">📍 {{ $order->shipping_address }}, {{ $order->shipping_city }}{{ $order->shipping_area ? ', ' . $order->shipping_area : '' }}{{ $order->shipping_postal_code ? ' - ' . $order->shipping_postal_code : '' }}</p>
</div>

## Payment Method

<div style="display: inline-block; background-color: #f0e6e6; color: #722F37; padding: 8px 16px; border-radius: 6px; font-size: 14px; font-weight: 500;">
💳 {{ ucfirst(str_replace('_', ' ', $order->payment_method)) }}
</div>

@if($order->buyer_notes)
## Order Notes

<x-mail::panel>
{{ $order->buyer_notes }}
</x-mail::panel>
@endif

<x-mail::button :url="$orderUrl">
View Order Details
</x-mail::button>

<p style="text-align: center; color: #888; font-size: 13px; margin-top: 20px;">
Questions about your order? Simply reply to this email or contact our support team.
</p>

Cheers,<br>
**{{ config('app.name') }} Team**
</x-mail::message>
