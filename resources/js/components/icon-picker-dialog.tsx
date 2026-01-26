import * as React from 'react';
import * as LucideIcons from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

type LucideIconComponent = React.ComponentType<{ className?: string }>;

class IconCellErrorBoundary extends React.Component<
    { children: React.ReactNode },
    { hasError: boolean }
> {
    state = { hasError: false };

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    render() {
        if (this.state.hasError) {
            return null;
        }
        return this.props.children;
    }
}

function getLucideIconEntries(): Array<{ name: string; Icon: LucideIconComponent }> {
    const source = (LucideIcons as unknown as { icons?: Record<string, unknown> }).icons || (LucideIcons as unknown as Record<string, unknown>);

    return Object.entries(source)
        .filter(([name]) => /^[A-Z]/.test(name))
        .filter(([name]) => !['LucideIcon', 'createLucideIcon'].includes(name))
        .filter(([, value]) => {
            if (typeof value === 'function') {
                return true;
            }
            if (value && typeof value === 'object') {
                const v = value as { $$typeof?: unknown; render?: unknown };
                return Boolean(v.$$typeof) && typeof v.render === 'function';
            }
            return false;
        })
        .map(([name, value]) => ({ name, Icon: value as unknown as LucideIconComponent }));
}

const ALL_ICONS = getLucideIconEntries();

interface IconPickerDialogProps {
    value?: string;
    onChange: (iconName: string) => void;
    title?: string;
    description?: string;
    disabled?: boolean;
}

export function IconPickerDialog({
    value,
    onChange,
    title = 'Select an Icon',
    description = 'Choose the best suited icon',
    disabled = false,
}: IconPickerDialogProps) {
    const [open, setOpen] = React.useState(false);
    const [query, setQuery] = React.useState('');

    const filtered = React.useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return ALL_ICONS;
        return ALL_ICONS.filter((i) => i.name.toLowerCase().includes(q));
    }, [query]);

    const selected = React.useMemo(() => {
        if (!value) return null;
        return ALL_ICONS.find((i) => i.name === value) || null;
    }, [value]);

    return (
        <>
            <Button
                type="button"
                variant="outline"
                className="h-10 w-10 p-0"
                onClick={() => setOpen(true)}
                disabled={disabled}
                aria-label={value ? `Selected icon: ${value}` : 'Pick an icon'}
            >
                {selected ? <selected.Icon className="h-5 w-5" /> : <LucideIcons.Image className="h-5 w-5" />}
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>{title}</DialogTitle>
                        <DialogDescription>{description}</DialogDescription>
                    </DialogHeader>

                    <Input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search..."
                    />

                    <ScrollArea className="h-[420px]">
                        <div className="grid grid-cols-6 gap-2 p-1 sm:grid-cols-8 md:grid-cols-10">
                            {filtered.map(({ name, Icon }) => (
                                <button
                                    key={name}
                                    type="button"
                                    onClick={() => {
                                        onChange(name);
                                        setOpen(false);
                                    }}
                                    className={cn(
                                        'flex h-10 w-10 items-center justify-center rounded-md border transition-colors',
                                        value === name
                                            ? 'border-primary bg-primary/10 text-primary'
                                            : 'border-input bg-background text-muted-foreground hover:bg-muted'
                                    )}
                                    aria-label={name}
                                    title={name}
                                >
                                    <IconCellErrorBoundary>
                                        <Icon className="h-5 w-5" />
                                    </IconCellErrorBoundary>
                                </button>
                            ))}
                        </div>
                    </ScrollArea>
                </DialogContent>
            </Dialog>
        </>
    );
}
