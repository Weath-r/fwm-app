import "server-only";
import { cache } from "react";
import { WarningHazardSchema } from "@/schemas/Warnings";
import { fetchItems } from "@/services/directus";
import { CACHE_TAGS } from "@/services/cacheTags";
import type { WarningHazard } from "@/types";

export const HAZARDS_CACHE_TAG = CACHE_TAGS.weatherHazards;

const HAZARDS_REVALIDATE_SECONDS = 604_800;

export const getWeatherHazards = cache(
    async (): Promise<WarningHazard[]> =>
        fetchItems("hazard_types", WarningHazardSchema, {
            next: { revalidate: HAZARDS_REVALIDATE_SECONDS, tags: [HAZARDS_CACHE_TAG] },
        })
);
