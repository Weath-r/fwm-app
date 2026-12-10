import "../../globals.css";
import { Commissioner } from "next/font/google";
import type { Viewport } from "next";
import UmamiScript from "@/components/Analytics/UmamiScript";
import EmbedHeightReporter from "@/components/Home/Fthiotida/embed/EmbedHeightReporter";
import { AppLanguages as languages } from "@/app/appConfig";

const fontFamily = Commissioner({
    subsets: ["greek"],
    weight: ["100", "300", "400", "600"],
});

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
};

export const dynamicParams = false;

export function generateStaticParams() {
    return languages.map((lng) => ({ lng }));
}

type EmbedLayoutProps = {
    children: React.ReactNode;
    params: Promise<{ lng: string }>;
};

export default async function EmbedLayout({ children, params }: Readonly<EmbedLayoutProps>) {
    const { lng } = await params;
    return (
        <html lang={lng}>
            <body className={fontFamily.className} style={{ margin: 0, background: "transparent" }}>
                {children}
                <EmbedHeightReporter />
                <UmamiScript />
            </body>
        </html>
    );
}
