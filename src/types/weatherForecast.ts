import type { z } from "zod";
import type { GfsForecastSchema, StationForecastSchema } from "@/schemas/Forecasts";

export type ForecastGFSData = z.infer<typeof GfsForecastSchema>;

export type GfsForecastObject = ForecastGFSData[string][number];

export type WeatherForecastResponse = z.infer<typeof StationForecastSchema>;

export type ForecastStructure = WeatherForecastResponse["full_forecast"];

export type ElevationKnownPoints = {
    lng: number;
    lat: number;
    elevation: number;
};
