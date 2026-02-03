<x-mail::message>
# Order Status Update

Your order status has been updated.

**Order Number:** {{ $order->order_number }}  
**Previous Status:** {{ $previousStatus }}  
**New Status:** **{{ $order->status_label }}**

---

@if($order->status->value === 'shipped')
## Shipping Information

Your order is on its way!

@if($order->tracking_number)
**Tracking Number:** {{ $order->tracking_number }}  
@endif
@if($order->shipping_provider)
**Shipping Provider:** {{ $order->shipping_provider }}  
@endif
@if($order->shipped_at)
**Shipped On:** {{ $order->shipped_at->format('F j, Y, g:i A') }}
@endif

@elseif($order->status->value === 'delivered')
## Delivery Confirmed

Your order has been delivered!

@if($order->delivered_at)
**Delivered On:** {{ $order->delivered_at->format('F j, Y, g:i A') }}
@endif

We hope you enjoy your purchase. If you have any issues, please contact us.

@elseif($order->status->value === 'cancelled')
## Order Cancelled

Your order has been cancelled.

@if($order->cancellation_reason)
**Reason:** {{ $order->cancellation_reason }}
@endif

If you have any questions, please contact our support team.

@elseif($order->status->value === 'confirmed')
## Order Confirmed

Great news! Your order has been confirmed and is being prepared.

@elseif($order->status->value === 'processing')
## Order Processing

Your order is currently being processed and will be shipped soon.

@endif

---

## Order Summary

**Total:** {{ $order->formatted_total }}

<x-mail::button :url="$orderUrl">
View Order Details
</x-mail::button>

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
