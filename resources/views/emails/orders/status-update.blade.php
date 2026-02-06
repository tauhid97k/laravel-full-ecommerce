<x-mail::message>
@php
$statusColors = [
    'pending' => ['bg' => '#fff8e6', 'text' => '#b8860b', 'icon' => '⏳'],
    'confirmed' => ['bg' => '#e6f4ea', 'text' => '#1e7e34', 'icon' => '✓'],
    'processing' => ['bg' => '#e6f0ff', 'text' => '#1a56db', 'icon' => '⚙️'],
    'shipped' => ['bg' => '#e6f4ea', 'text' => '#1e7e34', 'icon' => '🚚'],
    'delivered' => ['bg' => '#e6f4ea', 'text' => '#1e7e34', 'icon' => '📦'],
    'cancelled' => ['bg' => '#fde8e8', 'text' => '#c53030', 'icon' => '✕'],
];
$currentStatus = $statusColors[$order->status->value] ?? $statusColors['pending'];
@endphp

<div style="text-align: center; margin-bottom: 10px;">
<span style="display: inline-block; background-color: {{ $currentStatus['bg'] }}; color: {{ $currentStatus['text'] }}; padding: 8px 20px; border-radius: 25px; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">{{ $currentStatus['icon'] }} {{ $order->status_label }}</span>
</div>

# Order Status Update

Your order status has been updated.

<div style="background: linear-gradient(135deg, #faf7f5 0%, #f5f0ed 100%); border-radius: 12px; padding: 24px; margin: 24px 0;">
<table width="100%" cellpadding="0" cellspacing="0">
<tr>
<td style="padding: 8px 0;">
<span style="color: #888; font-size: 13px;">Order Number</span><br>
<span style="color: #722F37; font-size: 18px; font-weight: 700;">{{ $order->order_number }}</span>
</td>
<td align="right" style="padding: 8px 0;">
<span style="color: #888; font-size: 13px;">Total</span><br>
<span style="color: #333; font-size: 16px; font-weight: 600;">{{ $order->formatted_total }}</span>
</td>
</tr>
</table>
</div>

<div style="background-color: #fff; border: 1px solid #f0e6e6; border-radius: 10px; padding: 20px; margin: 20px 0;">
<table width="100%" cellpadding="0" cellspacing="0">
<tr>
<td style="width: 45%; text-align: center; padding: 10px;">
<span style="color: #999; font-size: 12px; text-transform: uppercase;">Previous Status</span><br>
<span style="color: #666; font-size: 15px; font-weight: 500; text-decoration: line-through;">{{ $previousStatus }}</span>
</td>
<td style="width: 10%; text-align: center; padding: 10px;">
<span style="color: #722F37; font-size: 20px;">→</span>
</td>
<td style="width: 45%; text-align: center; padding: 10px;">
<span style="color: #999; font-size: 12px; text-transform: uppercase;">New Status</span><br>
<span style="color: {{ $currentStatus['text'] }}; font-size: 15px; font-weight: 700;">{{ $order->status_label }}</span>
</td>
</tr>
</table>
</div>

@if($order->status->value === 'shipped')
<div style="background-color: #e6f4ea; border-radius: 10px; padding: 24px; margin: 20px 0; border-left: 4px solid #1e7e34;">
<p style="margin: 0 0 12px; color: #1e7e34; font-size: 16px; font-weight: 700;">🚚 Your Order is On Its Way!</p>
<p style="margin: 0 0 8px; color: #333; font-size: 14px;">Great news! Your package has been shipped and is heading your way.</p>
@if($order->tracking_number)
<p style="margin: 12px 0 4px; color: #666; font-size: 13px;">Tracking Number</p>
<p style="margin: 0; color: #1e7e34; font-size: 16px; font-weight: 600; font-family: monospace;">{{ $order->tracking_number }}</p>
@endif
@if($order->shipping_provider)
<p style="margin: 12px 0 0; color: #666; font-size: 13px;">Carrier: <strong>{{ $order->shipping_provider }}</strong></p>
@endif
@if($order->shipped_at)
<p style="margin: 8px 0 0; color: #666; font-size: 13px;">Shipped on {{ $order->shipped_at->format('F j, Y \a\t g:i A') }}</p>
@endif
</div>

@elseif($order->status->value === 'delivered')
<div style="background-color: #e6f4ea; border-radius: 10px; padding: 24px; margin: 20px 0; border-left: 4px solid #1e7e34;">
<p style="margin: 0 0 12px; color: #1e7e34; font-size: 16px; font-weight: 700;">📦 Delivered Successfully!</p>
<p style="margin: 0; color: #333; font-size: 14px;">Your order has been delivered. We hope you love your purchase!</p>
@if($order->delivered_at)
<p style="margin: 12px 0 0; color: #666; font-size: 13px;">Delivered on {{ $order->delivered_at->format('F j, Y \a\t g:i A') }}</p>
@endif
</div>

@elseif($order->status->value === 'cancelled')
<div style="background-color: #fde8e8; border-radius: 10px; padding: 24px; margin: 20px 0; border-left: 4px solid #c53030;">
<p style="margin: 0 0 12px; color: #c53030; font-size: 16px; font-weight: 700;">Order Cancelled</p>
<p style="margin: 0; color: #333; font-size: 14px;">Your order has been cancelled.</p>
@if($order->cancellation_reason)
<p style="margin: 12px 0 0; color: #666; font-size: 13px;">Reason: {{ $order->cancellation_reason }}</p>
@endif
</div>

@elseif($order->status->value === 'confirmed')
<div style="background-color: #e6f4ea; border-radius: 10px; padding: 24px; margin: 20px 0; border-left: 4px solid #1e7e34;">
<p style="margin: 0 0 12px; color: #1e7e34; font-size: 16px; font-weight: 700;">✓ Order Confirmed!</p>
<p style="margin: 0; color: #333; font-size: 14px;">Great news! Your order has been confirmed and is being prepared.</p>
</div>

@elseif($order->status->value === 'processing')
<div style="background-color: #e6f0ff; border-radius: 10px; padding: 24px; margin: 20px 0; border-left: 4px solid #1a56db;">
<p style="margin: 0 0 12px; color: #1a56db; font-size: 16px; font-weight: 700;">⚙️ Processing Your Order</p>
<p style="margin: 0; color: #333; font-size: 14px;">Your order is being processed and will be shipped soon.</p>
</div>
@endif

<x-mail::button :url="$orderUrl">
View Order Details
</x-mail::button>

<p style="text-align: center; color: #888; font-size: 13px; margin-top: 20px;">
Have questions? Reply to this email or contact our support team.
</p>

Cheers,<br>
**{{ config('app.name') }} Team**
</x-mail::message>
