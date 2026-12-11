import {
    BLOG_INDEX_DESCRIPTION,
    BLOG_INDEX_TITLE,
    buildBlogIndexMetadata,
} from "../blogIndexMetadata";

const categories = [
    { id: 1, label: "Εποχιακά", slug: "epochiaka", seo_description: "Εποχιακές προβλέψεις." },
    { id: 2, label: "Οδηγός", slug: "odigos", seo_description: null },
];

describe("buildBlogIndexMetadata", () => {
    it("describes the blog index with its own title, description and canonical", () => {
        const metadata = buildBlogIndexMetadata(categories);

        expect(metadata.title).toEqual({ absolute: `${BLOG_INDEX_TITLE} | myWEATHR.com` });
        expect(metadata.description).toBe(BLOG_INDEX_DESCRIPTION);
        expect(metadata.alternates?.canonical).toBe("https://myweathr.com/blog");
        expect(metadata.robots).toBeUndefined();
    });

    it("gives a category page its own title, SEO description and self-referencing canonical", () => {
        const metadata = buildBlogIndexMetadata(categories, "epochiaka");

        expect(metadata.title).toEqual({
            absolute: "Εποχιακά – Άρθρα καιρού για τη Φθιώτιδα | myWEATHR.com",
        });
        expect(metadata.description).toBe("Εποχιακές προβλέψεις.");
        expect(metadata.alternates?.canonical).toBe("https://myweathr.com/blog?category=epochiaka");
        expect(metadata.robots).toBeUndefined();
    });

    it("falls back to the blog description when a category has no SEO description", () => {
        expect(buildBlogIndexMetadata(categories, "odigos").description).toBe(
            BLOG_INDEX_DESCRIPTION
        );
    });

    it("keeps an unknown category out of the index and points it at the blog", () => {
        const metadata = buildBlogIndexMetadata(categories, "unknown");

        expect(metadata.robots).toEqual({ index: false, follow: true });
        expect(metadata.alternates?.canonical).toBe("https://myweathr.com/blog");
    });

    it("keeps the blog index description within 160 characters", () => {
        expect(BLOG_INDEX_DESCRIPTION.length).toBeLessThanOrEqual(160);
    });
});
