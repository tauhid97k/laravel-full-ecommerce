<x-mail::message>
# Order Confirmation

Thank you for your order! We're excited to let you know that we've received your order and it's being processed.

**Order Number:** {{ $order->order_number }}  
**Order Date:** {{ $order->created_at->format('F j, Y, g:i A') }}

---

## Order Details

<x-mail::table>
| Product | Qty | Price |
|:--------|:---:|------:|
@foreach($order->items as $item)
| {{ $item->product_name }} | {{ $item->quantity }} | {{ $item->formatted_total }} |
@endforeach
</x-mail::table>

---

**Subtotal:** {{ $order->formatted_subtotal }}  
**Shipping:** {{ $order->formatted_shipping_cost }}  
**Total:** **{{ $order->formatted_total }}**

---

## Shipping Information

**Name:** {{ $order->shipping_name }}  
**Phone:** {{ $order->shipping_phone }}  
**Address:** {{ $order->shipping_address }}  
**City:** {{ $order->shipping_city }}{{ $order->shipping_area ? ', ' . $order->shipping_area : '' }}  
@if($order->shipping_postal_code)
**Postal Code:** {{ $order->shipping_postal_code }}
@endif

---

## Payment Method

{{ ucfirst(str_replace('_', ' ', $order->payment_method)) }}

@if($order->buyer_notes)
---

## Order Notes

{{ $order->buyer_notes }}
@endif

<x-mail::button :url="$orderUrl">
View Your Order
</x-mail::button>

If you have any questions about your order, please don't hesitate to contact us.

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
