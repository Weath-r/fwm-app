"use client";

import { useEffect, useRef } from "react";

type TurnstileApi = {
    render: (container: HTMLElement, options: Record<string, unknown>) => string;
    remove: (widgetId: string) => void;
};

declare global {
    interface Window {
        turnstile?: TurnstileApi;
    }
}

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let scriptPromise: Promise<TurnstileApi> | null = null;

const loadTurnstile = (): Promise<TurnstileApi> => {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    scriptPromise ??= new Promise<TurnstileApi>((resolve, reject) => {
        const script = document.createElement("script");
        const fail = () => {
            scriptPromise = null;
            script.remove();
            reject(new Error("Turnstile failed to load"));
        };
        script.src = SCRIPT_URL;
        script.async = true;
        script.onload = () => (window.turnstile ? resolve(window.turnstile) : fail());
        script.onerror = fail;
        document.head.appendChild(script);
    });
    return scriptPromise;
};

type TurnstileWidgetProps = {
    lng: string;
    onToken: (token: string | null) => void;
    onUnavailable: () => void;
};

/** Tokens are single use: remount with a new `key` to request another one. */
export default function TurnstileWidget({ lng, onToken, onUnavailable }: TurnstileWidgetProps) {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
        let isActive = true;
        let removeWidget: (() => void) | undefined;

        if (!siteKey) {
            onUnavailable();
            return;
        }

        loadTurnstile()
            .then((turnstile) => {
                if (!isActive || !containerRef.current) return;
                const widgetId = turnstile.render(containerRef.current, {
                    sitekey: siteKey,
                    language: lng,
                    size: "flexible",
                    theme: "light",
                    callback: (token: string) => onToken(token),
                    "expired-callback": () => onToken(null),
                    "error-callback": () => {
                        onToken(null);
                        onUnavailable();
                        return true;
                    },
                });
                removeWidget = () => turnstile.remove(widgetId);
            })
            .catch(() => {
                if (isActive) onUnavailable();
            });

        return () => {
            isActive = false;
            removeWidget?.();
        };
    }, []);

    return <div ref={containerRef} className="min-h-[65px] w-full" />;
}
