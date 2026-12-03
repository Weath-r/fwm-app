import { notFound } from "next/navigation";
import BlogPostPage from "@/components/Blog/BlogPostPage";
import { getBlogPostById } from "@/services/getBlogPostById";
import { getBlogPosts } from "@/services/getBlogPosts";
import JsonLd from "@/components/Seo/JsonLd";
import { blogPostLastModified, postExcerpt } from "@/helpers/blog/blogHelpers";
import { assetUrl } from "@/helpers/assetsHandling";
import { buildBlogPostingSchema } from "@/helpers/seo/structuredData";
import configuration from "@/app/appConfig";

type BlogPostRouteProps = {
    params: Promise<{ id: string; slug: string }>;
};

export async function generateMetadata({ params }: BlogPostRouteProps) {
    const { id } = await params;
    const post = await getBlogPostById(+id);

    if (!post) {
        return {};
    }

    const description = postExcerpt(post.content);
    const pageUrl = `${configuration.metadata.site_url}/blog/${post.id}/${post.slug}`;

    return {
        title: post.title,
        description,
        alternates: {
            canonical: pageUrl,
        },
        openGraph: {
            title: post.title,
            description,
            url: pageUrl,
            siteName: configuration.metadata.site_name,
            images: [{ url: assetUrl(post.cover_image) }],
            locale: "el",
            type: "article",
            publishedTime: post.published_date,
            modifiedTime: blogPostLastModified(post).toISOString(),
            tags: post.tags ?? undefined,
        },
        twitter: {
            card: "summary_large_image",
            title: post.title,
            description,
            images: [assetUrl(post.cover_image)],
        },
    };
}

export default async function BlogPostRoute({ params }: BlogPostRouteProps) {
    const { id } = await params;
    const [post, allPosts] = await Promise.all([getBlogPostById(+id), getBlogPosts()]);

    if (!post) {
        notFound();
    }

    const relatedPosts = allPosts
        .filter(
            (candidate) => candidate.id !== post.id && candidate.category.id === post.category.id
        )
        .slice(0, 3);

    return (
        <>
            <JsonLd
                data={buildBlogPostingSchema({
                    headline: post.title,
                    description: postExcerpt(post.content),
                    pagePath: `/blog/${post.id}/${post.slug}`,
                    imageUrl: assetUrl(post.cover_image),
                    datePublished: post.published_date,
                    dateModified: blogPostLastModified(post).toISOString(),
                    authorName: post.author_name,
                    section: post.category.label,
                    keywords: post.tags,
                })}
            />
            <BlogPostPage post={post} relatedPosts={relatedPosts} />
        </>
    );
}
