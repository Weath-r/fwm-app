import "server-only";
import { cache } from "react";
import { ConfigurationSchema } from "@/schemas/ConfigurationSchemas";
import { fetchItems } from "@/services/directus";
import { CACHE_TAGS } from "@/services/cacheTags";
import { BASE_MENU } from "@/constants/navigation";
import { FeatureFlags, MenuLink } from "@/types";

/**
 * Server-side source of truth for the Directus `configurations` feature flags.
 *
 * The flags are fetched once per `revalidate` window and shared across every
 * request via the Next.js Data Cache (tagged so they can be revalidated on
 * demand). React `cache()` additionally dedupes calls within a single request,
 * so multiple server components awaiting the config trigger a single fetch.
 */

export const CONFIGURATION_CACHE_TAG = CACHE_TAGS.configurations;

const CONFIGURATION_REVALIDATE_SECONDS = 3600;

export const getConfiguration = cache(async (): Promise<FeatureFlags> => {
    try {
        const configurations = await fetchItems("configurations", ConfigurationSchema, {
            filter: { frontend: { _eq: true } },
            next: { revalidate: CONFIGURATION_REVALIDATE_SECONDS, tags: [CONFIGURATION_CACHE_TAG] },
        });
        return configurations.reduce<FeatureFlags>((featureFlags, currentConfiguration) => {
            featureFlags[currentConfiguration.value] = currentConfiguration.config;
            return featureFlags;
        }, {});
    } catch (error) {
        console.error("Failed to load configuration feature flags", error);
        return {};
    }
});

export const getMenu = cache(async (): Promise<MenuLink[]> => {
    return BASE_MENU;
});
