import "server-only";
import { cache } from "react";
import { fetchItems } from "@/services/directus";
import {
    StationDailyForecastSchema,
    type StationDailyForecast,
} from "@/schemas/FthiotidaForecasts";

const STATION_FORECASTS_REVALIDATE_SECONDS = 3600;

export const getStationDailyForecasts = cache(
    (stationIds: readonly number[]): Promise<StationDailyForecast[]> =>
        fetchItems("weather_forecasts", StationDailyForecastSchema, {
            filter: { station_id: { _in: stationIds } },
            sort: "-date_updated",
            next: { revalidate: STATION_FORECASTS_REVALIDATE_SECONDS },
        })
);
