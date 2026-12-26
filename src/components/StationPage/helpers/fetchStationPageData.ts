import { cache } from "react";
import { DataService } from "@/services/DataService";
import { getClimatologyData } from "@/services/getClimatologyData";
import { getStationConditions } from "@/services/getStationConditions";
import { withFallback } from "@/helpers/general/withFallback";
import type { StationPageData } from "@/types";

export const fetchStationPageData = async (
    lng: string,
    stationId: number
): Promise<StationPageData | null> => {
    const dataService = new DataService();

    const [conditions, monthReadings, historicalData] = await Promise.all([
        getStationConditions(lng, stationId, true),
        withFallback(
            dataService.fetchWeatherDataByStationPaginated({
                station_id: stationId,
                start_date: "$NOW(-1 month)",
                end_date: "$NOW",
                page: 1,
                limit: -1,
            }),
            [],
            `Month readings for station ${stationId}`
        ),
        withFallback(
            dataService.fetchStationHistoricalData(stationId),
            [],
            `Historical data for station ${stationId}`
        ),
    ]);

    if (!conditions) {
        return null;
    }

    const climateData = await withFallback(
        getClimatologyData(conditions.station.climatology_location_id),
        [],
        `Climatology for station ${stationId}`
    );

    return { conditions, monthReadings, historicalData, climateData };
};

export const getCachedStationPageData = cache(fetchStationPageData);
