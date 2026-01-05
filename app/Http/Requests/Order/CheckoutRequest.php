<?php

namespace App\Http\Requests\Order;

use Illuminate\Foundation\Http\FormRequest;

class CheckoutRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'max:20', 'regex:/^(\+254|0)?[17]\d{8}$/'],
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'order_notes' => ['nullable', 'string', 'max:500'],
            'house_number' => ['required', 'string', 'max:500'],
            'apartment' => ['nullable', 'string', 'max:255'],
            'country' => ['required', 'string', 'max:100'],
            'city' => ['required', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'postcode' => ['nullable', 'string', 'max:10'],
            'create_account' => ['nullable', 'boolean'],
            'payment_method' => ['required', 'string', 'in:mpesa,card,pesapal'],
            'shipping_method' => ['required', 'string', 'in:free_delivery,store_pickup,flat_rate,countrywide'],
            'terms_accepted' => ['nullable', 'accepted'], // Optional since we set it in frontend
            'age_confirmed' => ['required', 'accepted'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'email.required' => 'Email is required.',
            'email.email' => 'Please enter a valid email address.',
            'phone.required' => 'Phone number is required.',
            'phone.regex' => 'Please enter a valid Kenyan phone number.',
            'first_name.required' => 'First name is required.',
            'last_name.required' => 'Last name is required.',
            'house_number.required' => 'House number and street name is required.',
            'city.required' => 'City is required.',
            'payment_method.required' => 'Please select a payment method.',
            'payment_method.in' => 'Invalid payment method.',
            'shipping_method.required' => 'Please select a shipping method.',
            'terms_accepted.required' => 'You must accept the Terms & Conditions.',
            'age_confirmed.required' => 'You must confirm that you are 18 years or older.',
        ];
    }
}
