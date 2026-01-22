import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CmsImageUploader } from '@/components/cms-image-uploader';
import { toast } from 'sonner';
import { Save } from 'lucide-react';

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
        post('/dashboard/cms/settings', {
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

    return (
        <AppLayout>
            <Head title="CMS Settings" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">CMS Settings</h1>
                    <p className="text-muted-foreground">
                        Manage global site settings, contact information, and SEO defaults
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <Tabs defaultValue={defaultGroup} className="space-y-4 w-full">
                        <TabsList className="w-full">
                            {groups.map(group => (
                                <TabsTrigger key={group} value={group} className="py-3">
                                    {group.charAt(0).toUpperCase() + group.slice(1)}
                                </TabsTrigger>
                            ))}
                        </TabsList>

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

