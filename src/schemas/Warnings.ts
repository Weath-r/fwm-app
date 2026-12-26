import { z } from "zod";
import { TranslationsSchema } from "@/schemas/translations";

export const WarningLevelSchema = z.object({
    id: z.number(),
    label: z.string(),
    color: z.string().startsWith("#"),
    translations: TranslationsSchema,
});

export const WarningHazardSchema = z.object({
    id: z.number(),
    label: z.string(),
    asset: z.string(),
    translations: TranslationsSchema,
});

export const WarningSchema = z.object({
    id: z.number(),
    date_created: z.string(),
    meteoalarm_warning_id: z.string(),
    start_date: z.string(),
    end_date: z.string(),
    description_en: z.string().nullable(),
    description_el: z.string().nullable(),
    warning_location_id: z.object({
        label: z.string(),
        value: z.string(),
        geojson: z.string().nullable(),
        order: z.number().nullable(),
        translations: TranslationsSchema,
    }),
    level_id: WarningLevelSchema,
    hazard_id: WarningHazardSchema,
});
