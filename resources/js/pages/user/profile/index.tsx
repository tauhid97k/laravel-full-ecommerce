import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import UserLayout from '@/layouts/user-layout';
import { Head, useForm } from '@inertiajs/react';
import {
    Camera,
    FileText,
    Mail,
    Upload,
    User,
    UserCircle,
    X,
} from 'lucide-react';
import { useRef, useState } from 'react';

interface UserProfileProps {
    user: {
        id: number;
        name: string;
        email: string;
        username?: string;
        bio?: string;
        avatar?: string;
        created_at: string;
    };
}

export default function UserProfile({ user: initialUser }: UserProfileProps) {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [currentAvatar, setCurrentAvatar] = useState<string | null>(
        initialUser.avatar || null,
    );
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { props } = usePage<{ user?: { avatar?: string } }>();

    const {
        data,
        setData,
        post,
        delete: destroy,
        processing,
        errors,
        recentlySuccessful,
    } = useForm({
        name: initialUser.name,
        email: initialUser.email,
        username: initialUser.username || '',
        bio: initialUser.bio || '',
        password: '',
        password_confirmation: '',
        avatar: null as File | null,
    });
    const [deletingAvatar, setDeletingAvatar] = useState(false);

    // Update avatar when server returns new avatar URL
    useEffect(() => {
        if (props.user?.avatar && props.user.avatar !== currentAvatar) {
            setCurrentAvatar(props.user.avatar);
        }
    }, [props.user?.avatar]);

    // Create preview when file is selected
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('avatar', file);

            // Create preview URL
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    // Remove preview and reset file input
    const handleRemovePreview = () => {
        setPreviewUrl(null);
        setData('avatar', null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        // Ensure required fields are not empty (fallback to initial values)
        if (!data.name || data.name.trim() === '') {
            setData('name', initialUser.name);
        }
        if (!data.email || data.email.trim() === '') {
            setData('email', initialUser.email);
        }

        // Submit with FormData - Inertia will include all form data
        post('/user/profile', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                // Clear preview after successful save (useEffect will update currentAvatar from server)
                setPreviewUrl(null);
                // Reset password fields
                setData('password', '');
                setData('password_confirmation', '');
                // Reset avatar file input
                setData('avatar', null);
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            },
        });
    };

    const handleDeleteAvatar = () => {
        if (confirm('Are you sure you want to remove your profile picture?')) {
            setDeletingAvatar(true);
            destroy('/user/profile/avatar', {
                preserveScroll: true,
                onSuccess: () => {
                    setCurrentAvatar(null);
                    setDeletingAvatar(false);
                },
                onError: () => {
                    setDeletingAvatar(false);
                },
            });
        }
    };

    // Determine which image to show: preview > current avatar > fallback
    const displayImage = previewUrl || currentAvatar;

    return (
        <UserLayout>
            <Head title="My Profile" />

            <div className="space-y-6 p-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        My Profile
                    </h1>
                    <p className="mt-2 text-gray-600">
                        Manage your account information and preferences.
                    </p>
                </div>

                <form onSubmit={submit}>
                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Profile Picture */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Camera className="h-5 w-5" />
                                    Profile Picture
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex flex-col items-center gap-6">
                                    {/* Avatar Preview */}
                                    <div className="group relative">
                                        <Avatar className="h-32 w-32 border-4 border-gray-200 shadow-lg">
                                            <AvatarImage
                                                src={displayImage || undefined}
                                                alt={initialUser.name}
                                                className="object-cover"
                                            />
                                            <AvatarFallback className="bg-gradient-to-br from-[#6D182F] to-[#8B2A3C] text-4xl font-bold text-white">
                                                {initialUser.name
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        {previewUrl && (
                                            <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                                                <Button
                                                    type="button"
                                                    variant="destructive"
                                                    size="icon"
                                                    className="h-8 w-8"
                                                    onClick={
                                                        handleRemovePreview
                                                    }
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Upload Section */}
                                    <div className="w-full space-y-3">
                                        <div className="relative">
                                            <Input
                                                ref={fileInputRef}
                                                id="avatar"
                                                type="file"
                                                accept="image/*"
                                                onChange={handleFileChange}
                                                className="hidden"
                                            />
                                            <Label
                                                htmlFor="avatar"
                                                className="flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 transition-colors hover:border-[#6D182F] hover:bg-gray-50"
                                            >
                                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                    <Upload className="mb-3 h-10 w-10 text-gray-400" />
                                                    <p className="mb-2 text-sm text-gray-500">
                                                        <span className="font-semibold text-[#6D182F]">
                                                            Click to upload
                                                        </span>{' '}
                                                        or drag and drop
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        JPG, PNG or WEBP (MAX.
                                                        2MB)
                                                    </p>
                                                </div>
                                            </Label>
                                        </div>
                                        {previewUrl && (
                                            <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-3">
                                                <p className="text-sm font-medium text-green-800">
                                                    ✓ Image selected. Click
                                                    "Save Changes" to update.
                                                </p>
                                            </div>
                                        )}
                                        {errors.avatar && (
                                            <p className="text-sm text-red-600">
                                                {errors.avatar}
                                            </p>
                                        )}
                                        {currentAvatar && !previewUrl && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="w-full text-red-600 hover:bg-red-50 hover:text-red-700"
                                                onClick={handleDeleteAvatar}
                                                disabled={deletingAvatar}
                                            >
                                                <X className="mr-2 h-4 w-4" />
                                                {deletingAvatar
                                                    ? 'Removing...'
                                                    : 'Remove Profile Picture'}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Account Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Account Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <Label htmlFor="name">
                                        <User className="mr-2 inline h-4 w-4" />
                                        Full Name
                                    </Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData('name', e.target.value)
                                        }
                                        className="mt-1"
                                        required
                                    />
                                    {errors.name && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="email">
                                        <Mail className="mr-2 inline h-4 w-4" />
                                        Email
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) =>
                                            setData('email', e.target.value)
                                        }
                                        className="mt-1"
                                        required
                                    />
                                    {errors.email && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.email}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="username">
                                        <UserCircle className="mr-2 inline h-4 w-4" />
                                        Username
                                    </Label>
                                    <Input
                                        id="username"
                                        value={data.username}
                                        onChange={(e) =>
                                            setData('username', e.target.value)
                                        }
                                        className="mt-1"
                                    />
                                    {errors.username && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.username}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="bio">
                                        <FileText className="mr-2 inline h-4 w-4" />
                                        Bio
                                    </Label>
                                    <textarea
                                        id="bio"
                                        value={data.bio}
                                        onChange={(e) =>
                                            setData('bio', e.target.value)
                                        }
                                        className="mt-1 flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                                        rows={3}
                                    />
                                    {errors.bio && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.bio}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Change Password */}
                        <Card className="md:col-span-2">
                            <CardHeader>
                                <CardTitle>Change Password</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <Label htmlFor="password">
                                            New Password
                                        </Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            value={data.password}
                                            onChange={(e) =>
                                                setData(
                                                    'password',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1"
                                        />
                                        {errors.password && (
                                            <p className="mt-1 text-sm text-red-600">
                                                {errors.password}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <Label htmlFor="password_confirmation">
                                            Confirm Password
                                        </Label>
                                        <Input
                                            id="password_confirmation"
                                            type="password"
                                            value={data.password_confirmation}
                                            onChange={(e) =>
                                                setData(
                                                    'password_confirmation',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1"
                                        />
                                    </div>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Leave blank to keep your current password.
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="mt-6 flex justify-end">
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>

                    {recentlySuccessful && (
                        <div className="mt-4 rounded-md bg-green-50 p-4 text-sm text-green-800">
                            Profile updated successfully.
                        </div>
                    )}
                </form>
            </div>
        </UserLayout>
    );
}
