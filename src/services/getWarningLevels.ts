import "server-only";
import { cache } from "react";
import { WarningLevelSchema } from "@/schemas/Warnings";
import { fetchItems } from "@/services/directus";
import { CACHE_TAGS } from "@/services/cacheTags";
import type { WarningLevel } from "@/types";

export const WARNING_LEVELS_CACHE_TAG = CACHE_TAGS.warningLevels;

const WARNING_LEVELS_REVALIDATE_SECONDS = 604_800;

export const getWarningLevels = cache(
    async (): Promise<WarningLevel[]> =>
        fetchItems("warning_levels", WarningLevelSchema, {
            next: {
                revalidate: WARNING_LEVELS_REVALIDATE_SECONDS,
                tags: [WARNING_LEVELS_CACHE_TAG],
            },
        })
);
