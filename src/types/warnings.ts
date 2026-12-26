import type { z } from "zod";
import type { WarningHazardSchema, WarningLevelSchema, WarningSchema } from "@/schemas/Warnings";

export type WarningLevel = z.infer<typeof WarningLevelSchema>;

export type WarningHazard = z.infer<typeof WarningHazardSchema>;

export type WeatherWarnings = z.infer<typeof WarningSchema>;

export type GroupedWarnings = {
    assetName: string;
    location: string;
    warnings: WeatherWarnings[];
    geojson: string | null;
    warningLevel: WarningLevel;
    order: number;
};
