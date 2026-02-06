<tr>
<td>
<table class="footer" align="center" width="600" cellpadding="0" cellspacing="0" role="presentation">
<tr>
<td align="center" style="padding: 30px 40px 20px;">
<table cellpadding="0" cellspacing="0" role="presentation">
<tr>
<td align="center" style="padding-bottom: 20px;">
<a href="{{ config('app.url') }}" style="text-decoration: none;">
<img src="{{ asset('images/logo.png') }}" alt="{{ config('app.name') }}" style="height: 35px; width: auto; opacity: 0.7;">
</a>
</td>
</tr>
<tr>
<td align="center" style="padding-bottom: 15px;">
<p style="margin: 0; color: #8b7b7b; font-size: 13px;">
{{ Illuminate\Mail\Markdown::parse($slot) }}
</p>
</td>
</tr>
<tr>
<td align="center" style="padding-top: 15px; border-top: 1px solid #e8e0e0;">
<p style="margin: 0; color: #a09090; font-size: 12px;">
{{ config('app.name') }} · <a href="{{ config('app.url') }}" style="color: #722F37; text-decoration: none;">{{ parse_url(config('app.url'), PHP_URL_HOST) }}</a>
</p>
<p style="margin: 8px 0 0; color: #b0a0a0; font-size: 11px;">
This email was sent to you because you are a valued customer.
</p>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
