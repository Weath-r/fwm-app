import type { z } from "zod";
import type { BlogCategorySchema, BlogPostSchema } from "@/schemas/Blog";

export type BlogCategory = z.infer<typeof BlogCategorySchema>;

export type BlogPost = z.infer<typeof BlogPostSchema>;
