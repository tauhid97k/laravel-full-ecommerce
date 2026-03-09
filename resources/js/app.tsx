import '../css/app.css';

import { AgeVerification } from '@/components/age-verification';
import { CookieConsent } from '@/components/cookie-consent';
import { Toaster } from '@/components/ui/sonner';
import { createInertiaApp } from '@inertiajs/react';
import { configureEcho } from '@laravel/echo-react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { initializeTheme } from './hooks/use-appearance';

// Configure Echo for real-time notifications only if credentials are available
const reverbAppKey = import.meta.env.VITE_REVERB_APP_KEY;
const reverbHost = import.meta.env.VITE_REVERB_HOST;

if (reverbAppKey && reverbHost) {
    try {
        configureEcho({
            broadcaster: 'reverb',
            key: reverbAppKey,
            wsHost: reverbHost,
            wsPort: import.meta.env.VITE_REVERB_PORT ?? 8080,
            wssPort: import.meta.env.VITE_REVERB_PORT ?? 443,
            forceTLS: import.meta.env.VITE_REVERB_SCHEME === 'https',
            enabledTransports: ['ws', 'wss'],
        });
    } catch (error) {
        console.warn('Failed to configure Echo:', error);
        // Configure with dummy values to prevent hook errors
        try {
            configureEcho({
                broadcaster: 'reverb',
                key: 'dummy',
                wsHost: 'localhost',
                wsPort: 8080,
                wssPort: 443,
                forceTLS: false,
                enabledTransports: ['ws', 'wss'],
            });
        } catch {
            // Ignore
        }
    }
} else {
    // Configure with dummy values to prevent useEchoNotification hook from failing
    // The hook will be called but won't actually connect
    try {
        configureEcho({
            broadcaster: 'reverb',
            key: 'dummy',
            wsHost: 'localhost',
            wsPort: 8080,
            wssPort: 443,
            forceTLS: false,
            enabledTransports: ['ws', 'wss'],
        });
    } catch (error) {
        console.warn('Failed to configure Echo with dummy values:', error);
    }
}

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) =>
        resolvePageComponent(
            `./pages/${name}.tsx`,
            import.meta.glob('./pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <StrictMode>
                <AgeVerification />
                <App {...props} />
                <CookieConsent />
                <Toaster />
            </StrictMode>,
        );
    },
    progress: {
        color: '#6D182F',
    },
});

// This will set light / dark mode on load...
initializeTheme();
