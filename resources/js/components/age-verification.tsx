"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { LuWine } from "react-icons/lu";

const AGE_VERIFICATION_COOKIE = "age_verified";
const EXPIRATION_DAYS = 7;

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

function getInitialVerificationState(): boolean {
    return getCookie(AGE_VERIFICATION_COOKIE) === "true";
}

export function AgeVerification() {
    const [isVerified, setIsVerified] = useState(getInitialVerificationState);
    const [showDenied, setShowDenied] = useState(false);

    const handleVerify = () => {
        setCookie(AGE_VERIFICATION_COOKIE, "true", EXPIRATION_DAYS);
        setIsVerified(true);
    };

    const handleDeny = () => {
        setShowDenied(true);
    };

    if (isVerified) {
        return null;
    }

    if (showDenied) {
        return (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90">
                <div className="mx-4 max-w-md rounded-lg bg-card p-8 text-center shadow-2xl">
                    <div className="mb-4 flex justify-center">
                        <div className="rounded-full bg-destructive/10 p-4">
                            <LuWine className="h-12 w-12 text-destructive" />
                        </div>
                    </div>
                    <h2 className="mb-2 text-2xl font-bold text-foreground">
                        Access Denied
                    </h2>
                    <p className="mb-6 text-muted-foreground">
                        You must be of legal drinking age to access this website.
                        Please come back when you are old enough.
                    </p>
                    <Button
                        variant="outline"
                        onClick={() => {
                            window.location.href = "https://www.google.com";
                        }}
                    >
                        Leave Website
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <Dialog open={true} onOpenChange={() => {}}>
            <DialogContent
                showCloseButton={false}
                className="sm:max-w-sm"
                onPointerDownOutside={(e) => e.preventDefault()}
                onEscapeKeyDown={(e) => e.preventDefault()}
            >
                <DialogHeader className="text-center sm:text-center">
                    <div className="mb-2 flex justify-center">
                        <div className="rounded-full bg-primary/10 p-4">
                            <LuWine className="h-10 w-10 text-primary" />
                        </div>
                    </div>
                    <DialogTitle className="text-xl">
                        Are you over 18 years of age?
                    </DialogTitle>
                </DialogHeader>

                <DialogFooter className="flex-row justify-center gap-4 sm:justify-center">
                    <Button
                        onClick={handleVerify}
                        size="lg"
                        className="min-w-24"
                    >
                        YES
                    </Button>
                    <Button
                        variant="outline"
                        onClick={handleDeny}
                        size="lg"
                        className="min-w-24"
                    >
                        NO
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
