<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Http\UploadedFile;

/**
 * Validates file uploads by checking actual file magic bytes (signatures),
 * not just the client-declared MIME type or file extension.
 * This prevents attackers from uploading malicious files with fake extensions.
 */
class ValidFileSignature implements ValidationRule
{
    /**
     * Allowed MIME types for this validation.
     */
    protected array $allowedTypes;

    public function __construct(array $allowedTypes = ['image/jpeg', 'image/png', 'image/webp'])
    {
        $this->allowedTypes = $allowedTypes;
    }

    /**
     * Run the validation rule.
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (!$value instanceof UploadedFile) {
            $fail('The :attribute must be a valid uploaded file.');
            return;
        }

        $path = $value->getRealPath();
        if (!$path || !file_exists($path)) {
            $fail('The :attribute could not be read.');
            return;
        }

        // Read first 12 bytes for signature checking
        $handle = fopen($path, 'rb');
        if (!$handle) {
            $fail('The :attribute could not be opened for validation.');
            return;
        }
        
        $header = fread($handle, 12);
        fclose($handle);

        if ($header === false || strlen($header) < 4) {
            $fail('The :attribute file is too small or corrupted.');
            return;
        }

        // Check if file signature matches any allowed type
        $detectedType = $this->detectMimeType($header, $path);
        
        if ($detectedType === null) {
            $fail('The :attribute has an invalid or unrecognized file signature.');
            return;
        }

        if (!in_array($detectedType, $this->allowedTypes, true)) {
            $fail('The :attribute file type is not allowed.');
            return;
        }

        // Additional check: verify using PHP's built-in finfo (uses libmagic)
        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $finfoMime = $finfo->file($path);
        
        if ($finfoMime) {
            $normalizedFinfo = $this->normalizeMimeType($finfoMime);
            if (!in_array($normalizedFinfo, $this->allowedTypes, true)) {
                $fail('The :attribute file content does not match allowed types.');
                return;
            }
        }
    }

    /**
     * Detect MIME type from file header bytes.
     */
    protected function detectMimeType(string $header, string $path): ?string
    {
        // Check JPEG signatures (various JPEG markers)
        $jpegSignatures = [
            "\xFF\xD8\xFF\xE0",  // JFIF
            "\xFF\xD8\xFF\xE1",  // EXIF
            "\xFF\xD8\xFF\xE2",  // ICC Profile
            "\xFF\xD8\xFF\xE3",  // Samsung
            "\xFF\xD8\xFF\xE8",  // SPIFF
            "\xFF\xD8\xFF\xDB",  // Raw JPEG
            "\xFF\xD8\xFF\xEE",  // Adobe
        ];
        
        foreach ($jpegSignatures as $sig) {
            if (str_starts_with($header, $sig)) {
                return 'image/jpeg';
            }
        }

        // Check PNG signature
        if (str_starts_with($header, "\x89\x50\x4E\x47\x0D\x0A\x1A\x0A")) {
            return 'image/png';
        }

        // Check WebP (RIFF....WEBP)
        if (str_starts_with($header, 'RIFF') && strlen($header) >= 12 && substr($header, 8, 4) === 'WEBP') {
            return 'image/webp';
        }

        // Check GIF signatures
        if (str_starts_with($header, 'GIF87a') || str_starts_with($header, 'GIF89a')) {
            return 'image/gif';
        }

        // Check SVG (text-based, needs different approach)
        if (in_array('image/svg+xml', $this->allowedTypes, true)) {
            $content = @file_get_contents($path, false, null, 0, 1024);
            if ($content !== false) {
                $trimmed = ltrim($content);
                if (
                    (str_contains($content, '<?xml') && str_contains($content, '<svg')) ||
                    str_starts_with($trimmed, '<svg')
                ) {
                    return 'image/svg+xml';
                }
            }
        }

        return null;
    }

    /**
     * Normalize MIME type variations.
     */
    protected function normalizeMimeType(string $mime): string
    {
        return match ($mime) {
            'image/x-png' => 'image/png',
            'image/x-webp' => 'image/webp',
            'image/svg' => 'image/svg+xml',
            default => $mime,
        };
    }
}
