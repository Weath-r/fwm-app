import { z } from "zod";
import configuration from "@/app/appConfig";
import { GfsForecastSchema, StationForecastSchema } from "@/schemas/Forecasts";
import {
    FthiotidaForecastRecordSchema,
    type FthiotidaForecastRecord,
} from "@/schemas/FthiotidaForecasts";
import { fetchItems, fetchRows, requestDirectus } from "@/services/directus";
import type { ForecastGFSData, ForecastStructure } from "@/types";

export const fetchStationForecast = async (
    stationId: number
): Promise<ForecastStructure | null> => {
    const [forecast] = await fetchItems("weather_forecasts", StationForecastSchema, {
        filter: { station_id: { id: { _eq: stationId } } },
        sort: "-date_created",
        limit: 1,
    });
    return forecast?.full_forecast ?? null;
};

export const fetchFthiotidaForecasts = (
    next?: NextFetchRequestConfig
): Promise<FthiotidaForecastRecord[]> =>
    fetchItems("fthiotida_forecasts", FthiotidaForecastRecordSchema, {
        sort: "-id",
        limit: 10,
        next,
    });

// The newest GFS file, for the weather map.
export const fetchGfsForecast = async (): Promise<ForecastGFSData> => {
    const [file] = await fetchRows("files", z.object({ id: z.string() }), {
        filter: { folder: { _eq: configuration.forecastJsonFolder }, type: { _nnull: true } },
        sort: "-uploaded_on",
        limit: 1,
    });
    return file ? GfsForecastSchema.parse(await requestDirectus(`assets/${file.id}`)) : {};
};
