import type { z } from "zod";
import type { LocationSchema, StationSchema } from "@/schemas/Stations";

export type StationResponse = z.infer<typeof StationSchema>;

export type Station = {
    id: number;
    name: string;
    translations: StationResponse["translations"];
    location: z.infer<typeof LocationSchema>;
    currentWeatherDescription: string;
    currentWeatherConditionIcon: string;
};
