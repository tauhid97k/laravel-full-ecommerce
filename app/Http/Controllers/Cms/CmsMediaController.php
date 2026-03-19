<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use App\Models\EditorMedia;
use App\Rules\ValidFileSignature;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CmsMediaController extends Controller
{
    /**
     * Upload an image for CMS (logo, favicon, etc.)
     */
    public function upload(Request $request): JsonResponse
    {
        $request->validate([
            'image' => ['required', 'image', 'max:5120', new ValidFileSignature(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'])],
            'context' => ['nullable', 'string', 'max:50'], // e.g., 'logo', 'favicon', 'section_image'
        ]);

        $editorMedia = EditorMedia::create([
            'user_id' => Auth::id(),
            'context' => $request->input('context', 'cms'),
        ]);

        $media = $editorMedia
            ->addMediaFromRequest('image')
            ->toMediaCollection('images');

        return response()->json([
            'success' => true,
            'url' => $media->getUrl(),
            'mediaId' => $media->id,
            'urls' => [
                'original' => $media->getUrl(),
                'large' => $media->getUrl('large'),
                'medium' => $media->getUrl('medium'),
                'thumb' => $media->getUrl('thumb'),
            ],
        ]);
    }

    /**
     * Delete an uploaded image
     */
    public function destroy(Request $request): JsonResponse
    {
        $request->validate([
            'url' => ['required', 'string'],
        ]);

        $url = $request->input('url');

        // Find media by URL
        $media = \Spatie\MediaLibrary\MediaCollections\Models\Media::where('model_type', EditorMedia::class)
            ->get()
            ->first(function ($media) use ($url) {
                return $media->getUrl() === $url ||
                       str_contains($url, $media->file_name);
            });

        if (!$media) {
            return response()->json([
                'success' => false,
                'message' => 'Media not found',
            ], 404);
        }

        // Check ownership
        $editorMedia = EditorMedia::find($media->model_id);
        if ($editorMedia && $editorMedia->user_id !== Auth::id()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        // Delete the media
        $media->delete();

        // Delete the EditorMedia record if it has no more media
        if ($editorMedia && $editorMedia->media()->count() === 0) {
            $editorMedia->delete();
        }

        return response()->json([
            'success' => true,
            'message' => 'Image deleted successfully',
        ]);
    }
}

