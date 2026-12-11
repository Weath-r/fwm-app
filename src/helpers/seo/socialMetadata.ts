import type { Metadata } from "next";
import configuration from "@/app/appConfig";

export const DEFAULT_OG_IMAGE = {
    url: `${configuration.metadata.site_url}/assets/metadata/og-card.png`,
    width: 1200,
    height: 630,
    alt: configuration.metadata.site_name,
};

type SocialMetadataParams = {
    title: string;
    description: string;
    url: string;
    locale: string;
};

export const buildSocialMetadata = ({
    title,
    description,
    url,
    locale,
}: SocialMetadataParams): Pick<Metadata, "openGraph" | "twitter"> => ({
    openGraph: {
        title,
        description,
        url,
        siteName: configuration.metadata.site_name,
        images: [DEFAULT_OG_IMAGE],
        locale,
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [DEFAULT_OG_IMAGE.url],
    },
});
