import type { Metadata } from "next";
import configuration from "@/app/appConfig";
import type { BlogCategory } from "@/types";

export const BLOG_INDEX_TITLE = "Καιρός Λαμίας & Φθιώτιδας: άρθρα και οδηγοί";
export const BLOG_CATEGORY_TITLE_SUFFIX = "Άρθρα καιρού για τη Φθιώτιδα";
export const BLOG_INDEX_DESCRIPTION =
    "Άρθρα για τον καιρό στη Λαμία και τη Φθιώτιδα: μηνιαίες προβλέψεις, οδηγοί για τις προειδοποιήσεις καιρού και μετεωρολογία, με δεδομένα από τοπικούς σταθμούς.";

const BLOG_URL = `${configuration.metadata.site_url}/blog`;

export const blogCategoryUrl = (slug: string): string =>
    `${BLOG_URL}?category=${encodeURIComponent(slug)}`;

const pageMetadata = (title: string, description: string, url: string): Metadata => ({
    title: { absolute: `${title} | ${configuration.metadata.site_name}.com` },
    description,
    alternates: {
        canonical: url,
    },
    openGraph: {
        title,
        description,
        url,
        siteName: configuration.metadata.site_name,
        locale: "el",
        type: "website",
    },
    twitter: {
        card: "summary",
        title,
        description,
    },
});

export const buildBlogIndexMetadata = (
    categories: BlogCategory[],
    activeCategorySlug?: string
): Metadata => {
    if (!activeCategorySlug) {
        return pageMetadata(BLOG_INDEX_TITLE, BLOG_INDEX_DESCRIPTION, BLOG_URL);
    }

    const category = categories.find((candidate) => candidate.slug === activeCategorySlug);
    if (!category) {
        return {
            ...pageMetadata(BLOG_INDEX_TITLE, BLOG_INDEX_DESCRIPTION, BLOG_URL),
            robots: { index: false, follow: true },
        };
    }

    return pageMetadata(
        `${category.label} – ${BLOG_CATEGORY_TITLE_SUFFIX}`,
        category.seo_description || BLOG_INDEX_DESCRIPTION,
        blogCategoryUrl(category.slug)
    );
};
