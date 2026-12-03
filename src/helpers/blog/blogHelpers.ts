import dayjs, { GREECE_TIMEZONE } from "@/utils/dateTimeUtils";
import "dayjs/locale/el";
import sanitizeHtml from "sanitize-html";
import type { BlogPost } from "@/types";

const ALLOWED_CONTENT_TAGS = [
    "p",
    "h2",
    "h3",
    "h4",
    "ul",
    "ol",
    "li",
    "blockquote",
    "a",
    "strong",
    "em",
    "b",
    "i",
    "img",
    "br",
    "span",
    "hr",
    "table",
    "col",
    "colgroup",
    "tbody",
    "tr",
    "td",
];

export const sanitizeBlogContent = (html: string): string =>
    sanitizeHtml(html, {
        allowedTags: ALLOWED_CONTENT_TAGS,
        allowedAttributes: {
            a: ["href", "target", "rel"],
            img: ["src", "alt", "width", "height"],
        },
    });

export const formatBlogDate = (date: string): string =>
    dayjs(date).locale("el").format("D MMM YYYY");

export const formatReadingTime = (minutes: number): string =>
    minutes === 1 ? "1 λεπτό ανάγνωσης" : `${minutes} λεπτά ανάγνωσης`;

const stripHtml = (html: string): string =>
    html
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/\s+/g, " ")
        .trim();

const WORDS_PER_MINUTE = 230;

export const readingTime = (content: string): number => {
    const wordCount = stripHtml(content).split(" ").filter(Boolean).length;
    return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
};

const EXCERPT_LENGTH = 160;

export const postExcerpt = (content: string): string => {
    const text = stripHtml(content);
    if (text.length <= EXCERPT_LENGTH) return text;
    const truncated = text.slice(0, EXCERPT_LENGTH);
    const lastSpaceIndex = truncated.lastIndexOf(" ");
    return `${truncated.slice(0, lastSpaceIndex)}…`;
};

export const blogPostLastModified = ({
    published_date,
    date_updated,
}: Pick<BlogPost, "published_date" | "date_updated">): Date => {
    const publishedDate = new Date(published_date);
    if (!date_updated) {
        return publishedDate;
    }
    const updatedDate = new Date(date_updated);
    return updatedDate > publishedDate ? updatedDate : publishedDate;
};

export const blogPostUpdatedDay = ({
    published_date,
    date_updated,
}: Pick<BlogPost, "published_date" | "date_updated">): string | null => {
    if (!date_updated) {
        return null;
    }
    const updatedDay = dayjs.utc(date_updated).tz(GREECE_TIMEZONE).format("YYYY-MM-DD");
    return updatedDay > published_date ? updatedDay : null;
};
