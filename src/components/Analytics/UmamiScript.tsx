import Script from "next/script";

export default function UmamiScript() {
    const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
    if (!websiteId) {
        return null;
    }
    return (
        <Script
            src="/u/script.js"
            data-website-id={websiteId}
            data-domains="myweathr.com"
            strategy="afterInteractive"
        />
    );
}
