<?php

namespace App\Http\Requests\TableReservation;

use Illuminate\Foundation\Http\FormRequest;

class StoreTableReservationRequest extends FormRequest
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
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'max:20', 'regex:/^(?:\+254|0)[17]\d{8}$/'],
            'reservation_date' => ['required', 'date', 'after_or_equal:today'],
            'slot_start_time' => ['required', 'date_format:H:i'],
            'slot_end_time' => ['required', 'date_format:H:i', 'after:slot_start_time'],
            'number_of_guests' => ['required', 'integer', 'min:1', 'max:50'],
            'occasion' => ['nullable', 'string', 'max:100'],
            'special_notes' => ['nullable', 'string', 'max:1000'],
            'captcha_token' => ['nullable', 'string'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'first_name.required' => 'First name is required.',
            'last_name.required' => 'Last name is required.',
            'email.required' => 'Email address is required.',
            'email.email' => 'Please provide a valid email address.',
            'phone.required' => 'Phone number is required.',
            'phone.regex' => 'Please provide a valid Kenyan phone number.',
            'reservation_date.required' => 'Reservation date is required.',
            'reservation_date.after_or_equal' => 'Reservation date must be today or later.',
            'slot_start_time.required' => 'Please select a time slot.',
            'slot_end_time.required' => 'Please select a time slot.',
            'number_of_guests.required' => 'Number of guests is required.',
            'number_of_guests.min' => 'At least 1 guest is required.',
            'number_of_guests.max' => 'Maximum 50 guests allowed.',
        ];
    }
}
