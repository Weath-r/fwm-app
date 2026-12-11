import dayjs, { GREECE_TIMEZONE } from "@/utils/dateTimeUtils";
import "dayjs/locale/el";
import sanitizeHtml from "sanitize-html";
import type { BlogPost } from "@/types";
import configuration, { AppLanguages } from "@/app/appConfig";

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

const BLOG_LANGUAGE = "el";
const NON_LOCALIZED_ROOT_SEGMENTS = [
    "api",
    "_next",
    "blog",
    "embed",
    "assets",
    "u",
    "sitemap.xml",
    "robots.txt",
    "favicon.ico",
    "sw.js",
];
const SITE_ORIGIN = new URL(configuration.metadata.site_url).origin;

export const localizeBlogHref = (href: string): string => {
    const isRootRelative = href.startsWith("/") && !href.startsWith("//");
    const isSiteAbsolute = href === SITE_ORIGIN || href.startsWith(`${SITE_ORIGIN}/`);
    if (!isRootRelative && !isSiteAbsolute) {
        return href;
    }

    const url = new URL(href, SITE_ORIGIN);
    const firstSegment = url.pathname.split("/")[1];
    if (AppLanguages.includes(firstSegment) || NON_LOCALIZED_ROOT_SEGMENTS.includes(firstSegment)) {
        return href;
    }

    const localizedPath =
        url.pathname === "/" ? `/${BLOG_LANGUAGE}` : `/${BLOG_LANGUAGE}${url.pathname}`;
    const localizedHref = `${localizedPath}${url.search}${url.hash}`;
    return isRootRelative ? localizedHref : `${SITE_ORIGIN}${localizedHref}`;
};

export const sanitizeBlogContent = (html: string): string =>
    sanitizeHtml(html, {
        allowedTags: ALLOWED_CONTENT_TAGS,
        allowedAttributes: {
            a: ["href", "target", "rel"],
            img: ["src", "alt", "width", "height"],
        },
        transformTags: {
            a: (tagName, attribs) => ({
                tagName,
                attribs: attribs.href
                    ? { ...attribs, href: localizeBlogHref(attribs.href) }
                    : attribs,
            }),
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
