import type { MetadataRoute } from "next";
import configuration from "./appConfig";

import { getWeatherStations } from "@/services/getWeatherStations";
import { getBlogPosts } from "@/services/getBlogPosts";
import { getBlogCategories } from "@/services/getBlogCategories";
import { urlStationName } from "@/helpers/createStationName";
import { blogPostLastModified } from "@/helpers/blog/blogHelpers";
import { blogCategoryUrl } from "@/helpers/blog/blogIndexMetadata";

type SitemapEntry = MetadataRoute.Sitemap[0];
type EntryOptions = Pick<SitemapEntry, "lastModified" | "changeFrequency" | "priority">;

function bilingualEntries(
    enUrl: string,
    elUrl: string,
    options: EntryOptions
): MetadataRoute.Sitemap {
    const alternates = {
        languages: {
            en: enUrl,
            el: elUrl,
            "x-default": enUrl,
        },
    };
    return [
        { url: enUrl, ...options, alternates },
        { url: elUrl, ...options, alternates },
    ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const now = new Date();

    const routes: MetadataRoute.Sitemap = [
        ...bilingualEntries(
            `${configuration.metadata.site_url}/en`,
            `${configuration.metadata.site_url}/el`,
            {
                lastModified: now,
                changeFrequency: "hourly",
                priority: 1,
            }
        ),
        ...bilingualEntries(
            `${configuration.metadata.site_url}/en/weather-map`,
            `${configuration.metadata.site_url}/el/weather-map`,
            {
                lastModified: now,
                changeFrequency: "hourly",
                priority: 0.9,
            }
        ),
        ...bilingualEntries(
            `${configuration.metadata.site_url}/en/stations`,
            `${configuration.metadata.site_url}/el/stations`,
            {
                lastModified: now,
                changeFrequency: "hourly",
                priority: 0.8,
            }
        ),
        ...bilingualEntries(
            `${configuration.metadata.site_url}/en/warnings`,
            `${configuration.metadata.site_url}/el/warnings`,
            {
                lastModified: now,
                changeFrequency: "daily",
                priority: 0.5,
            }
        ),
        ...bilingualEntries(
            `${configuration.metadata.site_url}/en/fthiotida-forecast`,
            `${configuration.metadata.site_url}/el/fthiotida-forecast`,
            {
                lastModified: now,
                changeFrequency: "daily",
                priority: 0.8,
            }
        ),
        ...bilingualEntries(
            `${configuration.metadata.site_url}/en/about-us`,
            `${configuration.metadata.site_url}/el/about-us`,
            {
                lastModified: now,
                changeFrequency: "yearly",
                priority: 0.5,
            }
        ),
        ...bilingualEntries(
            `${configuration.metadata.site_url}/en/privacy`,
            `${configuration.metadata.site_url}/el/privacy`,
            {
                lastModified: now,
                changeFrequency: "yearly",
                priority: 0.2,
            }
        ),
        {
            url: `${configuration.metadata.site_url}/blog`,
            lastModified: now,
            changeFrequency: "daily",
            priority: 0.7,
        },
    ];

    try {
        const response = await getWeatherStations();

        const stationEntries = response.flatMap((station) =>
            bilingualEntries(
                `${configuration.metadata.site_url}/en/station/${station.id}/${urlStationName(station.name)}`,
                `${configuration.metadata.site_url}/el/station/${station.id}/${urlStationName(station.name)}`,
                { lastModified: now, changeFrequency: "hourly", priority: 0.8 }
            )
        );

        const liveWeatherEntries = response.flatMap((station) =>
            bilingualEntries(
                `${configuration.metadata.site_url}/en/live-weather-conditions/${station.id}/${urlStationName(station.name)}`,
                `${configuration.metadata.site_url}/el/live-weather-conditions/${station.id}/${urlStationName(station.name)}`,
                { lastModified: now, changeFrequency: "hourly", priority: 0.5 }
            )
        );

        routes.push(...stationEntries, ...liveWeatherEntries);
    } catch (error) {
        console.error("Failed to fetch weather stations:", error);
    }

    try {
        const posts = await getBlogPosts();

        const blogPostEntries: MetadataRoute.Sitemap = posts.map((post) => ({
            url: `${configuration.metadata.site_url}/blog/${post.id}/${post.slug}`,
            lastModified: blogPostLastModified(post),
            changeFrequency: "monthly",
            priority: 0.6,
        }));

        routes.push(...blogPostEntries);
    } catch (error) {
        console.error("Failed to fetch blog posts:", error);
    }

    try {
        const categories = await getBlogCategories();

        const blogCategoryEntries: MetadataRoute.Sitemap = categories.map((category) => ({
            url: blogCategoryUrl(category.slug),
            lastModified: now,
            changeFrequency: "weekly",
            priority: 0.6,
        }));

        routes.push(...blogCategoryEntries);
    } catch (error) {
        console.error("Failed to fetch blog categories:", error);
    }

    return routes;
}
