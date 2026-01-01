import { Head, useForm } from '@inertiajs/react';
import UserLayout from '@/layouts/user-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Mail, UserCircle, FileText } from 'lucide-react';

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
    const { data, setData, put, processing, errors, recentlySuccessful } = useForm({
        name: initialUser.name,
        email: initialUser.email,
        username: initialUser.username || '',
        bio: initialUser.bio || '',
        password: '',
        password_confirmation: '',
        avatar: null as File | null,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put('/user/profile', {
            forceFormData: true,
        });
    };

    return (
        <UserLayout>
            <Head title="My Profile" />

            <div className="space-y-6 p-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
                    <p className="mt-2 text-gray-600">Manage your account information and preferences.</p>
                </div>

                <form onSubmit={submit}>
                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Profile Picture */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Profile Picture</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <Avatar className="h-24 w-24">
                                        <AvatarImage src={initialUser.avatar} alt={initialUser.name} />
                                        <AvatarFallback className="bg-primary text-white text-2xl">
                                            {initialUser.name.charAt(0).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <Label htmlFor="avatar">Change Avatar</Label>
                                        <Input
                                            id="avatar"
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => setData('avatar', e.target.files?.[0] || null)}
                                            className="mt-1"
                                        />
                                        <p className="text-sm text-muted-foreground mt-1">
                                            JPG, PNG or WEBP. Max size 2MB.
                                        </p>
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
                                        <User className="inline mr-2 h-4 w-4" />
                                        Full Name
                                    </Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className="mt-1"
                                        required
                                    />
                                    {errors.name && (
                                        <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="email">
                                        <Mail className="inline mr-2 h-4 w-4" />
                                        Email
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className="mt-1"
                                        required
                                    />
                                    {errors.email && (
                                        <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="username">
                                        <UserCircle className="inline mr-2 h-4 w-4" />
                                        Username
                                    </Label>
                                    <Input
                                        id="username"
                                        value={data.username}
                                        onChange={(e) => setData('username', e.target.value)}
                                        className="mt-1"
                                    />
                                    {errors.username && (
                                        <p className="mt-1 text-sm text-red-600">{errors.username}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="bio">
                                        <FileText className="inline mr-2 h-4 w-4" />
                                        Bio
                                    </Label>
                                    <textarea
                                        id="bio"
                                        value={data.bio}
                                        onChange={(e) => setData('bio', e.target.value)}
                                        className="mt-1 flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        rows={3}
                                    />
                                    {errors.bio && (
                                        <p className="mt-1 text-sm text-red-600">{errors.bio}</p>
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
                                        <Label htmlFor="password">New Password</Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            className="mt-1"
                                        />
                                        {errors.password && (
                                            <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                                        )}
                                    </div>
                                    <div>
                                        <Label htmlFor="password_confirmation">Confirm Password</Label>
                                        <Input
                                            id="password_confirmation"
                                            type="password"
                                            value={data.password_confirmation}
                                            onChange={(e) => setData('password_confirmation', e.target.value)}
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

