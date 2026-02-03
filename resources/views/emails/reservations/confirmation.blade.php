<x-mail::message>
# Reservation {{ $reservation->status === 'confirmed' ? 'Confirmed' : 'Received' }}

@if($reservation->status === 'confirmed')
Great news! Your table reservation has been confirmed.
@else
Thank you for your reservation request. We've received it and will confirm shortly.
@endif

---

## Reservation Details

**Reservation Number:** {{ $reservation->reservation_number }}  
**Date:** {{ $reservation->reservation_date->format('l, F j, Y') }}  
**Time:** {{ $reservation->formatted_time_slot }}  
**Number of Guests:** {{ $reservation->number_of_guests }}

@if($reservation->occasion)
**Occasion:** {{ ucfirst(str_replace('_', ' ', $reservation->occasion)) }}
@endif

@if($reservation->table)
**Table:** {{ $reservation->table->name }}{{ $reservation->table->location ? ' (' . $reservation->table->location . ')' : '' }}
@endif

---

## Guest Information

**Name:** {{ $reservation->full_name }}  
**Email:** {{ $reservation->email }}  
**Phone:** {{ $reservation->phone }}

@if($reservation->special_notes)
---

## Special Requests

{{ $reservation->special_notes }}
@endif

---

## Important Information

- Please arrive on time. We hold reservations for 15 minutes past the booking time.
- If you need to cancel or modify your reservation, please contact us at least 24 hours in advance.
- For parties larger than 6, please call us directly to discuss arrangements.

@if($reservation->status !== 'confirmed')
<x-mail::panel>
**Note:** Your reservation is pending confirmation. You will receive another email once it's confirmed.
</x-mail::panel>
@endif

If you have any questions, please don't hesitate to contact us.

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
