import "server-only";
import { cache } from "react";
import { DataService } from "@/services/DataService";
import type { StationDailyForecast } from "@/schemas/FthiotidaForecasts";

const STATION_FORECASTS_REVALIDATE_SECONDS = 3600;

export const getStationDailyForecasts = cache(
    (stationIds: readonly number[]): Promise<StationDailyForecast[]> =>
        new DataService().fetchStationDailyForecasts(stationIds, {
            revalidate: STATION_FORECASTS_REVALIDATE_SECONDS,
        })
);
