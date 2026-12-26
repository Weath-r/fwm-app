import "server-only";
import { cache } from "react";
import { ClimatologySchema } from "@/schemas/Stations";
import { fetchItems } from "@/services/directus";
import { CACHE_TAGS } from "@/services/cacheTags";
import type { ClimateWeatherData } from "@/types";

export const CLIMATOLOGY_CACHE_TAG = CACHE_TAGS.climatologyData;

const CLIMATOLOGY_REVALIDATE_SECONDS = 604_800;

export const getClimatologyData = cache(
    async (climatologyLocationId: number): Promise<ClimateWeatherData[]> =>
        fetchItems("historical_climatological_data", ClimatologySchema, {
            filter: { climatology_location_id: { _eq: climatologyLocationId } },
            next: {
                revalidate: CLIMATOLOGY_REVALIDATE_SECONDS,
                tags: [CLIMATOLOGY_CACHE_TAG, `${CLIMATOLOGY_CACHE_TAG}-${climatologyLocationId}`],
            },
        })
);
