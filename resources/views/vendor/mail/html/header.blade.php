@props(['url'])
<tr>
<td class="header" style="padding: 30px 0 20px; text-align: center; background: linear-gradient(135deg, #722F37 0%, #8B4557 100%); border-radius: 12px 12px 0 0;">
<a href="{{ $url }}" style="display: inline-block; text-decoration: none;">
<img src="{{ asset('images/white-logo.png') }}" class="logo" alt="{{ config('app.name') }}" style="height: 50px; width: auto; margin-bottom: 10px;">
<div style="color: #ffffff; font-size: 22px; font-weight: 700; letter-spacing: 0.5px; margin-top: 5px;">
{{ config('app.name') }}
</div>
</a>
</td>
</tr>
