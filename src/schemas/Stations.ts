import { z } from "zod";
import { jsonColumn } from "@/schemas/directusFields";
import { TranslationsSchema } from "@/schemas/translations";

export const LocationSchema = jsonColumn(
    z.object({ type: z.string(), coordinates: z.tuple([z.number(), z.number()]) })
);

export const StationSchema = z.object({
    id: z.number(),
    name: z.string().min(1),
    location: LocationSchema.nullable(),
    elevation: z.number().nullable(),
    translations: TranslationsSchema.nullable(),
    accuweather_location: z
        .object({
            current_weather_description: z.string().nullable(),
            weather_condition_icon: z.object({ asset: z.string() }).nullable(),
        })
        .nullable(),
});

export const StationFrostSchema = z.object({
    night_date: z.string(),
    frost_level: z.number().int().min(1).max(4),
    air_frost_level: z.number(),
    frost_from: z.string(),
    frost_to: z.string(),
});

export const EnvironmentSchema = z.object({
    hourly: jsonColumn(
        z.object({
            time: z.array(z.string()),
            uv_index: z.array(z.number().nullable()),
            european_aqi: z.array(z.number().nullable()),
        })
    ),
});

export const MonthlyHistorySchema = z.object({
    year: z.number(),
    month: z.number(),
    avg_temperature: z.number().nullable(),
    total_percipitation: z.number().nullable(),
    avg_windspd: z.number().nullable(),
    avg_winddir: z.number().nullable(),
});

export const ClimatologySchema = z.object({
    month_id: z.object({ value: z.string(), translations: TranslationsSchema }),
    max_temperature: z.number(),
    min_temperature: z.number(),
    mean_temperature: z.number(),
    precipitation: z.number(),
});
