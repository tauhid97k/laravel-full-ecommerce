<x-mail::message>
# Reservation Status Updated

Hello {{ $reservation->first_name }},

Your reservation status has been updated.

**Reservation #:** {{ $reservation->reservation_number }}<br>
**Date:** {{ $date }}<br>
**Time:** {{ $time }}<br>
**Guests:** {{ $reservation->number_of_guests }}<br>
**Status:** {{ $status }}

@if ($reservation->status === 'confirmed')
Your reservation has been confirmed. We look forward to hosting you!
@elseif ($reservation->status === 'cancelled')
@if ($reservation->cancellation_reason)
**Reason:** {{ $reservation->cancellation_reason }}
@else
Your reservation has been cancelled.
@endif
@elseif ($reservation->status === 'completed')
Thank you for visiting! Your reservation has been marked as completed.
@elseif ($reservation->status === 'no_show')
You did not attend your reservation. Please contact us if you need to reschedule.
@endif

@if ($reservation->table)
**Table:** {{ $reservation->table->name }}
@endif

<x-mail::button :url="url('/reservations/' . $reservation->id)">
View Reservation
</x-mail::button>

If you have any questions, please contact us.

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
