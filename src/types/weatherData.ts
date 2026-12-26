import type { z } from "zod";
import type { MeasurementsSchema, ReadingSchema, StationReadingSchema } from "@/schemas/Readings";
import type { EnvironmentSchema, MonthlyHistorySchema } from "@/schemas/Stations";

export type MonthReading = z.infer<typeof MeasurementsSchema>;

export type WeatherDataResponse = z.infer<typeof ReadingSchema> & { temp_difference?: number };

export type WeatherStation = z.infer<typeof StationReadingSchema>["weather_station_id"];

export type WeatherHistoricalData = z.infer<typeof MonthlyHistorySchema>;

export type EnvironmentalData = z.infer<typeof EnvironmentSchema>;

export type StationEnvironmentalConditions = {
    uvIndex: number | null;
    airQualityIndex: number | null;
};
