import type { z } from "zod";
import type { MeasurementsSchema, ReadingSchema, StationReadingSchema } from "@/schemas/Readings";

export type MonthReading = z.infer<typeof MeasurementsSchema>;

export type WeatherDataResponse = z.infer<typeof ReadingSchema> & { temp_difference?: number };

export type WeatherStation = z.infer<typeof StationReadingSchema>["weather_station_id"];

export type FrostData = {
    frost_location_id: number;
    frost_level: number;
    frost_date: string;
};

export type WeatherHistoricalData = {
    weather_station_id: number;
    year: number;
    month: number;
    avg_temperature: number;
    avg_humidity: number;
    avg_barometer: number;
    total_percipitation: number;
    avg_windspd: number;
    avg_winddir: number;
};

export type EnvironmentalData = {
    cluster: number;
    current: {
        time: string;
        interval: number;
        uv_index: number;
        european_aqi: number;
    };
    hourly: {
        time: string[];
        uv_index: number[];
        european_aqi: number[];
    };
    units: {
        time: string;
        interval: string;
        uv_index: string;
        european_aqi: string;
    };
    date_updated: string;
};

export type StationEnvironmentalConditions = {
    uvIndex: number | null;
    airQualityIndex: number | null;
};
