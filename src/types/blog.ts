export type BlogCategory = {
    id: number;
    label: string;
    slug: string;
    seo_description?: string | null;
};

export type BlogPost = {
    id: number;
    slug: string;
    title: string;
    published_date: string;
    date_updated: string | null;
    featured: boolean;
    tags: string[] | null;
    cover_image: string;
    content: string;
    author_name: string;
    category: BlogCategory;
};
