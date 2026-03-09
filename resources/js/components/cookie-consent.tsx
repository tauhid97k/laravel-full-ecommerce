"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LuCookie } from "react-icons/lu";

const COOKIE_CONSENT_KEY = "cookie_consent";
const EXPIRATION_DAYS = 365;

function getCookie(name: string): string | null {
    if (typeof document === "undefined") return null;
    const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
    return match ? match[2] : null;
}

function setCookie(name: string, value: string, days: number): void {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
}

function getInitialConsentState(): boolean {
    const consent = getCookie(COOKIE_CONSENT_KEY);
    return consent === "accepted" || consent === "declined";
}

export function CookieConsent() {
    const [isDismissed, setIsDismissed] = useState(getInitialConsentState);

    const handleAccept = () => {
        setCookie(COOKIE_CONSENT_KEY, "accepted", EXPIRATION_DAYS);
        setIsDismissed(true);
    };

    const handleDecline = () => {
        setCookie(COOKIE_CONSENT_KEY, "declined", EXPIRATION_DAYS);
        setIsDismissed(true);
    };

    if (isDismissed) {
        return null;
    }

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card p-4 shadow-lg">
            <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 sm:flex-row">
                <div className="flex items-center gap-3">
                    <div className="rounded-full bg-primary/10 p-2">
                        <LuCookie className="h-6 w-6 text-primary" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                        We use cookies to enhance your experience. By continuing to visit this site you agree to our use of cookies.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={handleAccept} size="sm">
                        Accept
                    </Button>
                    <Button onClick={handleDecline} variant="outline" size="sm">
                        Decline
                    </Button>
                </div>
            </div>
        </div>
    );
}
