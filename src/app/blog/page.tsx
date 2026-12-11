import type { Metadata } from "next";
import BlogIndexPage from "@/components/Blog/BlogIndexPage";
import { getBlogPosts } from "@/services/getBlogPosts";
import { getBlogCategories } from "@/services/getBlogCategories";
import { buildBlogIndexMetadata } from "@/helpers/blog/blogIndexMetadata";

type BlogPageProps = {
    searchParams: Promise<{ category?: string }>;
};

export async function generateMetadata({ searchParams }: BlogPageProps): Promise<Metadata> {
    const [{ category }, categories] = await Promise.all([searchParams, getBlogCategories()]);
    return buildBlogIndexMetadata(categories, category);
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
    const [{ category }, posts] = await Promise.all([searchParams, getBlogPosts()]);

    return <BlogIndexPage posts={posts} activeCategorySlug={category} />;
}
