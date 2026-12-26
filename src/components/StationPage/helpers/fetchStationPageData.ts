import { cache } from "react";
import { DataService } from "@/services/DataService";
import { fetchMonthReadings } from "@/services/readings";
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
        withFallback(fetchMonthReadings(stationId), [], `Month readings for station ${stationId}`),
        withFallback(
            dataService.fetchStationHistoricalData(stationId),
            [],
            `Historical data for station ${stationId}`
        ),
    ]);

    if (!conditions) {
        return null;
    }

    const { climatology_location_id: climatologyLocationId } = conditions.station;
    const climateData =
        climatologyLocationId === null
            ? []
            : await withFallback(
                  getClimatologyData(climatologyLocationId),
                  [],
                  `Climatology for station ${stationId}`
              );

    return { conditions, monthReadings, historicalData, climateData };
};

export const getCachedStationPageData = cache(fetchStationPageData);
