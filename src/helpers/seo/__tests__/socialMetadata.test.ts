import { DEFAULT_OG_IMAGE, buildSocialMetadata } from "../socialMetadata";

describe("buildSocialMetadata", () => {
    const metadata = buildSocialMetadata({
        title: "Weather warnings",
        description: "Active weather warnings.",
        url: "https://myweathr.com/en/warnings",
        locale: "en",
    });

    it("includes every required Open Graph property, image included", () => {
        expect(metadata.openGraph).toEqual({
            title: "Weather warnings",
            description: "Active weather warnings.",
            url: "https://myweathr.com/en/warnings",
            siteName: "myWEATHR",
            images: [DEFAULT_OG_IMAGE],
            locale: "en",
            type: "website",
        });
    });

    it("uses an absolute image URL so it resolves without a metadataBase", () => {
        expect(DEFAULT_OG_IMAGE.url).toBe("https://myweathr.com/assets/metadata/og-card.png");
    });

    it("gives the Twitter card the page's own title, description and image", () => {
        expect(metadata.twitter).toEqual({
            card: "summary_large_image",
            title: "Weather warnings",
            description: "Active weather warnings.",
            images: [DEFAULT_OG_IMAGE.url],
        });
    });
});
