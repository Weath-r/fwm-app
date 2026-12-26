import {
    EnvironmentSchema,
    FrostSchema,
    MonthlyHistorySchema,
    StationSchema,
} from "@/schemas/Stations";
import { fetchItems } from "@/services/directus";
import type { EnvironmentalData, StationResponse, WeatherHistoricalData } from "@/types";

export const fetchStations = (next?: NextFetchRequestConfig): Promise<StationResponse[]> =>
    fetchItems("weather_stations", StationSchema, {
        filter: { status: { _eq: "published" } },
        next,
    });

export const fetchFrostLevel = async (municipalityId: number): Promise<number | null> => {
    const [frost] = await fetchItems("frost_data", FrostSchema, {
        filter: { frost_location_id: { municipality_id: { _eq: municipalityId } } },
        sort: "-date_created",
        limit: 1,
    });
    return frost?.frost_level ?? null;
};

export const fetchEnvironment = (clusterId: number): Promise<EnvironmentalData[]> =>
    fetchItems("environmental_data", EnvironmentSchema, {
        filter: { cluster: { id: { _eq: clusterId } } },
    });

export const fetchMonthlyHistory = (stationId: number): Promise<WeatherHistoricalData[]> =>
    fetchItems("weather_data_aggregated_monthly", MonthlyHistorySchema, {
        filter: { weather_station_id: { _eq: stationId } },
        sort: "-year,-month",
    });
