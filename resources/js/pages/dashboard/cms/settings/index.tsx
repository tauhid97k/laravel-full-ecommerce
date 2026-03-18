import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CmsImageUploader } from '@/components/cms-image-uploader';
import { toast } from 'sonner';
import { Save, Settings, ArrowLeft, Globe, Phone, Share2, Image } from 'lucide-react';

interface Setting {
    id: number;
    key: string;
    value: string;
    type: string;
    group: string;
    description?: string;
}

interface Props {
    settings: Record<string, Setting[]>;
    currentGroup: string;
    groups: string[];
}

const groupIcons: Record<string, React.ElementType> = {
    site: Globe,
    contact: Phone,
    social: Share2,
    branding: Image,
};

export default function CmsSettingsIndex({ settings, currentGroup, groups }: Props) {
    // Ensure we have a valid default group
    const defaultGroup = currentGroup && groups.includes(currentGroup)
        ? currentGroup
        : (groups.length > 0 ? groups[0] : 'site');

    const { data, setData, post, processing } = useForm({
        settings: Object.values(settings).flat().map(setting => ({
            key: setting.key,
            value: setting.value || '',
            type: setting.type,
            group: setting.group,
        })),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/management/cms/settings', {
            onSuccess: () => {
                toast.success('Settings updated successfully');
            },
            onError: () => {
                toast.error('Failed to update settings');
            },
        });
    };

    const updateSetting = (key: string, value: string) => {
        setData('settings', data.settings.map(s =>
            s.key === key ? { ...s, value } : s
        ));
    };

    const totalSettings = Object.values(settings).flat().length;

    return (
        <AppLayout>
            <Head title="Site Settings" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/management/cms">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                                <Settings className="h-6 w-6 text-blue-500" />
                                Site Settings
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Configure global site settings, branding, and contact information
                            </p>
                        </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                        {totalSettings} settings across {groups.length} groups
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <Tabs defaultValue={defaultGroup} className="space-y-6 w-full">
                        <Card>
                            <CardContent className="pt-6">
                                <TabsList className="w-full h-auto flex-wrap gap-2 bg-transparent p-0">
                                    {groups.map(group => {
                                        const Icon = groupIcons[group] || Settings;
                                        return (
                                            <TabsTrigger
                                                key={group}
                                                value={group}
                                                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-4 py-2.5 rounded-lg border gap-2"
                                            >
                                                <Icon className="h-4 w-4" />
                                                {group.charAt(0).toUpperCase() + group.slice(1)}
                                            </TabsTrigger>
                                        );
                                    })}
                                </TabsList>
                            </CardContent>
                        </Card>

                        {groups.map(group => {
                            const groupSettings = settings[group] || [];
                            return (
                                <TabsContent key={group} value={group} className="space-y-4">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>
                                                {group.charAt(0).toUpperCase() + group.slice(1)} Settings
                                            </CardTitle>
                                            <CardDescription>
                                                Configure {group} related settings
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            {groupSettings.map(setting => {
                                                const isImageType = setting.type === 'image';
                                                const currentValue = data.settings.find(s => s.key === setting.key)?.value || '';

                                                return (
                                                    <div key={setting.id} className="space-y-2">
                                                        {isImageType ? (
                                                            <CmsImageUploader
                                                                value={currentValue}
                                                                onChange={(url) => updateSetting(setting.key, url || '')}
                                                                context={setting.key}
                                                                label={setting.key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                                description={setting.description}
                                                                maxSize={setting.key.includes('favicon') ? 1 : 5}
                                                                accept={setting.key.includes('favicon') ? 'image/png,image/svg+xml,image/x-icon' : 'image/jpeg,image/png,image/webp,image/svg+xml'}
                                                            />
                                                        ) : setting.type === 'textarea' ? (
                                                            <>
                                                                <Label htmlFor={setting.key}>
                                                                    {setting.key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                                </Label>
                                                                <Textarea
                                                                    id={setting.key}
                                                                    value={currentValue}
                                                                    onChange={(e) => updateSetting(setting.key, e.target.value)}
                                                                    rows={3}
                                                                />
                                                                {setting.description && (
                                                                    <p className="text-sm text-muted-foreground">
                                                                        {setting.description}
                                                                    </p>
                                                                )}
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Label htmlFor={setting.key}>
                                                                    {setting.key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                                </Label>
                                                                <Input
                                                                    id={setting.key}
                                                                    type={setting.type === 'boolean' ? 'checkbox' : 'text'}
                                                                    value={currentValue}
                                                                    onChange={(e) => updateSetting(setting.key, e.target.value)}
                                                                />
                                                                {setting.description && (
                                                                    <p className="text-sm text-muted-foreground">
                                                                        {setting.description}
                                                                    </p>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </CardContent>
                                    </Card>
                                </TabsContent>
                            );
                        })}
                    </Tabs>

                    <div className="mt-6 flex justify-end">
                        <Button type="submit" disabled={processing}>
                            <Save className="mr-2 h-4 w-4" />
                            Save Settings
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}

