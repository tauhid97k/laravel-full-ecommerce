<x-mail::message>
@php
$isConfirmed = $reservation->status === 'confirmed';
@endphp

<div style="text-align: center; margin-bottom: 10px;">
@if($isConfirmed)
<span style="display: inline-block; background-color: #e6f4ea; color: #1e7e34; padding: 8px 20px; border-radius: 25px; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">✓ Reservation Confirmed</span>
@else
<span style="display: inline-block; background-color: #fff8e6; color: #b8860b; padding: 8px 20px; border-radius: 25px; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">⏳ Reservation Pending</span>
@endif
</div>

# {{ $isConfirmed ? 'Your Table is Reserved!' : 'Reservation Request Received' }}

@if($isConfirmed)
Great news! Your table reservation has been confirmed. We're looking forward to hosting you!
@else
Thank you for your reservation request. We've received it and will confirm shortly.
@endif

<div style="background: linear-gradient(135deg, #faf7f5 0%, #f5f0ed 100%); border-radius: 12px; padding: 24px; margin: 24px 0; text-align: center;">
<p style="margin: 0 0 5px; color: #888; font-size: 13px;">Reservation Number</p>
<p style="margin: 0; color: #722F37; font-size: 22px; font-weight: 700; letter-spacing: 1px;">{{ $reservation->reservation_number }}</p>
</div>

<div style="background-color: #fff; border: 2px solid {{ $isConfirmed ? '#e6f4ea' : '#fff8e6' }}; border-radius: 12px; padding: 0; margin: 20px 0; overflow: hidden;">
<div style="background-color: {{ $isConfirmed ? '#e6f4ea' : '#fff8e6' }}; padding: 15px 20px;">
<p style="margin: 0; color: {{ $isConfirmed ? '#1e7e34' : '#b8860b' }}; font-size: 14px; font-weight: 600;">📅 Reservation Details</p>
</div>
<div style="padding: 20px;">
<table width="100%" cellpadding="0" cellspacing="0">
<tr>
<td style="padding: 12px 0; border-bottom: 1px solid #f0e6e6;">
<span style="color: #888; font-size: 13px;">Date</span><br>
<span style="color: #333; font-size: 16px; font-weight: 600;">{{ $reservation->reservation_date->format('l, F j, Y') }}</span>
</td>
</tr>
<tr>
<td style="padding: 12px 0; border-bottom: 1px solid #f0e6e6;">
<span style="color: #888; font-size: 13px;">Time</span><br>
<span style="color: #333; font-size: 16px; font-weight: 600;">{{ $reservation->formatted_time_slot }}</span>
</td>
</tr>
<tr>
<td style="padding: 12px 0;{{ $reservation->occasion || $reservation->table ? ' border-bottom: 1px solid #f0e6e6;' : '' }}">
<span style="color: #888; font-size: 13px;">Party Size</span><br>
<span style="color: #333; font-size: 16px; font-weight: 600;">{{ $reservation->number_of_guests }} {{ $reservation->number_of_guests > 1 ? 'Guests' : 'Guest' }}</span>
</td>
</tr>
@if($reservation->occasion)
<tr>
<td style="padding: 12px 0;{{ $reservation->table ? ' border-bottom: 1px solid #f0e6e6;' : '' }}">
<span style="color: #888; font-size: 13px;">Occasion</span><br>
<span style="color: #333; font-size: 16px; font-weight: 600;">🎉 {{ ucfirst(str_replace('_', ' ', $reservation->occasion)) }}</span>
</td>
</tr>
@endif
@if($reservation->table)
<tr>
<td style="padding: 12px 0;">
<span style="color: #888; font-size: 13px;">Assigned Table</span><br>
<span style="color: #333; font-size: 16px; font-weight: 600;">{{ $reservation->table->name }}{{ $reservation->table->location ? ' (' . $reservation->table->location . ')' : '' }}</span>
</td>
</tr>
@endif
</table>
</div>
</div>

## Guest Information

<div style="background-color: #faf7f5; border-radius: 10px; padding: 20px; margin: 16px 0;">
<p style="margin: 0 0 8px; font-weight: 600; color: #333; font-size: 16px;">{{ $reservation->full_name }}</p>
<p style="margin: 0 0 4px; color: #666; font-size: 14px;">📧 {{ $reservation->email }}</p>
<p style="margin: 0; color: #666; font-size: 14px;">📞 {{ $reservation->phone }}</p>
</div>

@if($reservation->special_notes)
## Special Requests

<x-mail::panel>
{{ $reservation->special_notes }}
</x-mail::panel>
@endif

## Please Remember

<div style="background-color: #fff; border: 1px solid #f0e6e6; border-radius: 10px; padding: 20px; margin: 16px 0;">
<table width="100%" cellpadding="0" cellspacing="0">
<tr>
<td style="padding: 8px 0; color: #555; font-size: 14px;">⏰ Please arrive on time. We hold reservations for 15 minutes.</td>
</tr>
<tr>
<td style="padding: 8px 0; color: #555; font-size: 14px;">📝 Contact us 24 hours in advance to cancel or modify.</td>
</tr>
<tr>
<td style="padding: 8px 0; color: #555; font-size: 14px;">👥 For parties larger than 6, please call us directly.</td>
</tr>
</table>
</div>

@if(!$isConfirmed)
<div style="background-color: #fff8e6; border-radius: 10px; padding: 20px; margin: 20px 0; border-left: 4px solid #b8860b;">
<p style="margin: 0; color: #8b6914; font-size: 14px;"><strong>⏳ Pending Confirmation</strong><br>Your reservation is pending confirmation. You will receive another email once it's confirmed.</p>
</div>
@endif

<p style="text-align: center; color: #888; font-size: 13px; margin-top: 24px;">
Questions? Simply reply to this email or give us a call.
</p>

We look forward to seeing you!<br>
**{{ config('app.name') }} Team**
</x-mail::message>
