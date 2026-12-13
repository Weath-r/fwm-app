"use client";

import { useSelectedLayoutSegment } from "next/navigation";

const SEGMENTS_WITHOUT_FOOTER = new Set(["weather-map"]);

export default function SiteFooterVisibility({ children }: { children: React.ReactNode }) {
    const segment = useSelectedLayoutSegment();
    if (segment && SEGMENTS_WITHOUT_FOOTER.has(segment)) return null;
    return children;
}
