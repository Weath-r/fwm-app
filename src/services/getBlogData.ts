import "server-only";
import { cache } from "react";
import { BlogCategorySchema, BlogPostSchema } from "@/schemas/Blog";
import { CACHE_TAGS } from "@/services/cacheTags";
import { fetchItems } from "@/services/directus";
import type { BlogCategory, BlogPost } from "@/types";

const isPublished = { status: { _eq: "published" } };
const postsCache = { revalidate: 3_600, tags: [CACHE_TAGS.blogPosts] };
const categoriesCache = { revalidate: 86_400, tags: [CACHE_TAGS.blogCategories] };

export const getBlogPosts = cache(
    (): Promise<BlogPost[]> =>
        fetchItems("blog", BlogPostSchema, {
            filter: isPublished,
            sort: "-published_date",
            next: postsCache,
        })
);

export const getBlogPostById = cache(async (id: number): Promise<BlogPost | null> => {
    const [post] = await fetchItems("blog", BlogPostSchema, {
        filter: { ...isPublished, id: { _eq: id } },
        limit: 1,
        next: postsCache,
    });
    return post ?? null;
});

export const getBlogCategories = cache(
    (): Promise<BlogCategory[]> =>
        fetchItems("blog_categories", BlogCategorySchema, {
            filter: isPublished,
            sort: "sort",
            next: categoriesCache,
        })
);
