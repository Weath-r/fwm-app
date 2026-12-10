"use client";
import { useEffect } from "react";

export const EMBED_HEIGHT_MESSAGE = "fwm:embed:height";

export default function EmbedHeightReporter() {
    useEffect(() => {
        if (window.parent === window || typeof ResizeObserver === "undefined") {
            return;
        }
        let reportedHeight = -1;
        const report = () => {
            const height = Math.ceil(document.body.getBoundingClientRect().height);
            if (height !== reportedHeight) {
                reportedHeight = height;
                window.parent.postMessage({ type: EMBED_HEIGHT_MESSAGE, height }, "*");
            }
        };
        const observer = new ResizeObserver(report);
        observer.observe(document.body);
        report();
        return () => observer.disconnect();
    }, []);
    return null;
}
