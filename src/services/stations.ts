import {
    EnvironmentSchema,
    MonthlyHistorySchema,
    StationFrostSchema,
    StationSchema,
} from "@/schemas/Stations";
import { fetchItems } from "@/services/directus";
import type {
    EnvironmentalData,
    StationFrostRecord,
    StationResponse,
    WeatherHistoricalData,
} from "@/types";

export const fetchStations = (next?: NextFetchRequestConfig): Promise<StationResponse[]> =>
    fetchItems("weather_stations", StationSchema, {
        filter: { status: { _eq: "published" } },
        next,
    });

export const fetchStationFrost = (
    stationId: number,
    fromNight: string
): Promise<StationFrostRecord[]> =>
    fetchItems("station_frost_forecasts", StationFrostSchema, {
        filter: {
            station_id: { _eq: stationId },
            night_date: { _gte: fromNight },
            frost_level: { _gt: 0 },
        },
        sort: "night_date",
    });

export const fetchEnvironment = (clusterId: number): Promise<EnvironmentalData[]> =>
    fetchItems("environmental_data", EnvironmentSchema, {
        filter: { cluster: { id: { _eq: clusterId } } },
    });

export const fetchMonthlyHistory = (stationId: number): Promise<WeatherHistoricalData[]> =>
    fetchItems("weather_data_aggregated_monthly", MonthlyHistorySchema, {
        filter: { weather_station_id: { _eq: stationId } },
        sort: "-year,-month",
    });
