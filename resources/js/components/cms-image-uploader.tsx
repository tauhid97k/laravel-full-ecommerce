import { cn } from '@/lib/utils';
import { ImagePlus, Loader2, X } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';

interface CmsImageUploaderProps {
    value?: string | null;
    onChange: (url: string | null) => void;
    accept?: string;
    maxSize?: number; // in MB
    className?: string;
    disabled?: boolean;
    error?: string;
    context?: string; // e.g., 'logo', 'favicon', 'section_image'
    label?: string;
    description?: string;
}

export function CmsImageUploader({
    value,
    onChange,
    accept = 'image/jpeg,image/png,image/webp,image/svg+xml',
    maxSize = 5,
    className,
    disabled = false,
    error,
    context = 'cms',
    label,
    description,
}: CmsImageUploaderProps) {
    const inputRef = React.useRef<HTMLInputElement>(null);
    const [preview, setPreview] = React.useState<string | null>(value || null);
    const [uploading, setUploading] = React.useState(false);
    const [localError, setLocalError] = React.useState<string | null>(null);

    // Update preview when value changes
    React.useEffect(() => {
        setPreview(value || null);
    }, [value]);

    const validateFile = (file: File): boolean => {
        setLocalError(null);

        // Check file type
        const acceptedTypes = accept.split(',').map((t) => t.trim());
        if (!acceptedTypes.includes(file.type)) {
            setLocalError(`Invalid file type. Please upload ${accept.split(',').join(', ')}.`);
            return false;
        }

        // Check file size
        const maxBytes = maxSize * 1024 * 1024;
        if (file.size > maxBytes) {
            setLocalError(`File size must be less than ${maxSize}MB.`);
            return false;
        }

        return true;
    };

    const uploadFile = async (file: File) => {
        setUploading(true);
        setLocalError(null);

        // Show immediate preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result as string);
        };
        reader.readAsDataURL(file);

        try {
            const formData = new FormData();
            formData.append('image', file);
            formData.append('context', context);

            // Use fetch with proper CSRF token handling
            // Get CSRF token from meta tag or cookie
            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content') || 
                document.cookie
                    .split('; ')
                    .find(row => row.startsWith('XSRF-TOKEN='))
                    ?.split('=')[1];

            // Include credentials to send cookies
            const response = await fetch('/dashboard/cms/media/upload', {
                method: 'POST',
                body: formData,
                credentials: 'same-origin',
                headers: {
                    'X-CSRF-TOKEN': csrfToken || '',
                    'X-Requested-With': 'XMLHttpRequest',
                    Accept: 'application/json',
                },
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `Upload failed: ${response.status}`);
            }

            const data = await response.json();

            if (data.success && data.url) {
                onChange(data.url);
                toast.success('Image uploaded successfully');
            } else {
                throw new Error('Upload failed: Invalid response');
            }
        } catch (err: any) {
            const errorMessage = err.message || 'Upload failed. Please try again.';
            setLocalError(errorMessage);
            setPreview(value || null); // Revert to previous value
            toast.error(errorMessage);
        } finally {
            setUploading(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && validateFile(file)) {
            uploadFile(file);
        }
        // Reset input so same file can be selected again
        if (inputRef.current) {
            inputRef.current.value = '';
        }
    };

    const handleRemove = async (e: React.MouseEvent) => {
        e.stopPropagation();
        
        if (value) {
            // Optionally delete from server
            try {
                const csrfToken = document
                    .querySelector('meta[name="csrf-token"]')
                    ?.getAttribute('content');

                await fetch('/dashboard/cms/media/delete', {
                    method: 'DELETE',
                    headers: {
                        'X-CSRF-TOKEN': csrfToken || '',
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                    },
                    body: JSON.stringify({ url: value }),
                });
            } catch (err) {
                // Ignore delete errors
            }
        }

        onChange(null);
        setPreview(null);
        setLocalError(null);
    };

    const openFileDialog = () => {
        if (!disabled && !uploading) {
            inputRef.current?.click();
        }
    };

    const displayError = error || localError;

    return (
        <div className={cn('space-y-2', className)}>
            {label && (
                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                    {label}
                </label>
            )}
            
            <div className="relative">
                <div
                    onClick={!preview && !uploading ? openFileDialog : undefined}
                    className={cn(
                        'aspect-square w-40 overflow-hidden rounded-lg border-2 transition-colors',
                        preview ? 'border-solid cursor-pointer' : 'border-dashed',
                        !preview && !uploading && 'cursor-pointer hover:border-primary/50',
                        !preview && !uploading && 'border-input',
                        preview && (displayError ? 'border-destructive' : 'border-input'),
                        disabled && 'cursor-not-allowed opacity-50',
                        !preview && displayError && 'border-destructive'
                    )}
                >
                    <input
                        ref={inputRef}
                        type="file"
                        accept={accept}
                        onChange={handleFileChange}
                        disabled={disabled || uploading}
                        className="hidden"
                    />
                    {uploading ? (
                        <div className="flex size-full flex-col items-center justify-center gap-2 bg-muted/50">
                            <Loader2 className="size-6 animate-spin text-primary" />
                            <p className="text-xs text-muted-foreground">Uploading...</p>
                        </div>
                    ) : preview ? (
                        <img
                            src={preview}
                            alt="Preview"
                            className="size-full object-contain"
                            onClick={openFileDialog}
                        />
                    ) : (
                        <div className="flex size-full flex-col items-center justify-center gap-1 p-2 text-center">
                            <ImagePlus className="size-6 text-muted-foreground" />
                            <p className="text-xs text-muted-foreground">Click to upload</p>
                            <p className="text-xs text-muted-foreground/70">Max {maxSize}MB</p>
                        </div>
                    )}
                </div>
                {preview && !disabled && !uploading && (
                    <button
                        type="button"
                        onClick={handleRemove}
                        className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-destructive text-white shadow-sm transition-transform hover:scale-110"
                    >
                        <X className="size-3.5" />
                    </button>
                )}
            </div>

            {description && !displayError && (
                <p className="text-xs text-muted-foreground">{description}</p>
            )}

            {displayError && (
                <p className="text-sm text-destructive">{displayError}</p>
            )}
        </div>
    );
}

