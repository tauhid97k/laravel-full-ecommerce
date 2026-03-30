<?php

namespace App\Http\Requests\Category;

use App\Rules\ValidFileSignature;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCategoryRequest extends FormRequest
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
        $categoryId = $this->route('category')->id;

        return [
            'name' => ['required', 'string', 'max:255', Rule::unique('categories', 'name')->ignore($categoryId)],
            'description' => ['nullable', 'string', 'max:5000'],
            'meta_description' => ['nullable', 'string', 'max:160'],
            'parent_id' => ['nullable', 'exists:categories,id', Rule::notIn([$categoryId])],
            'is_active' => ['boolean'],
            'is_featured' => ['nullable', 'boolean'],
            'show_in_under_shop_menu' => ['nullable', 'boolean'],
            'image' => ['nullable', 'image', 'mimes:jpeg,png,webp', 'max:2048', new ValidFileSignature(['image/jpeg', 'image/png', 'image/webp'])],
            'remove_image' => ['nullable', 'boolean'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Category name is required.',
            'name.unique' => 'This category name already exists.',
            'parent_id.exists' => 'Selected parent category does not exist.',
            'parent_id.not_in' => 'A category cannot be its own parent.',
            'image.max' => 'Image size cannot exceed 2MB.',
        ];
    }
}
