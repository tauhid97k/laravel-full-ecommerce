<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Rules\ValidFileSignature;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class UserProfileController extends Controller
{
    public function show(Request $request): Response
    {
        $user = $request->user();
        $user->load('media');

        return Inertia::render('user/profile/index', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'username' => $user->username,
                'bio' => $user->bio,
                'avatar' => $user->getFirstMediaUrl('avatar'),
                'created_at' => $user->created_at,
            ],
        ]);
    }

    public function update(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email,' . $user->id],
            'username' => ['nullable', 'string', 'max:255', 'unique:users,username,' . $user->id],
            'bio' => ['nullable', 'string', 'max:1000'],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
            'avatar' => ['nullable', 'image', 'mimes:jpeg,png,webp', 'max:2048', new ValidFileSignature(['image/jpeg', 'image/png', 'image/webp'])],
        ]);

        $user->fill([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'username' => $validated['username'] ?? null,
            'bio' => $validated['bio'] ?? null,
        ]);

        if (!empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        if ($request->hasFile('avatar')) {
            if ($user->hasMedia('avatar')) {
                $user->clearMediaCollection('avatar');
            }
            $user->addMediaFromRequest('avatar')
                ->toMediaCollection('avatar');
        }

        $user->save();
        $user->load('media');

        // Return updated user data with fresh avatar URL
        return back()->with([
            'success' => 'Profile updated successfully.',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'username' => $user->username,
                'bio' => $user->bio,
                'avatar' => $user->getFirstMediaUrl('avatar'),
                'created_at' => $user->created_at,
            ],
        ]);
    }

    public function deleteAvatar(Request $request)
    {
        $user = $request->user();

        if ($user->hasMedia('avatar')) {
            $user->clearMediaCollection('avatar');
        }

        return redirect()->route('user.profile')->with('success', 'Profile picture removed successfully.');
    }
}

