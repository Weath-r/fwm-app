import "server-only";
import { cache } from "react";
import { DataService } from "@/services/DataService";
import { fetchLatestReadingByStation } from "@/services/readings";
import { localiseStation, toStationReading } from "@/helpers/stationReading";
import { resolveEnvironmentalConditions } from "@/helpers/weatherCalculations";
import { withFallback } from "@/helpers/general/withFallback";
import dayjs from "@/utils/dateTimeUtils";
import type { StationConditions, StationReading } from "@/types";

const OFFLINE_AFTER_MS = 24 * 60 * 60 * 1000;

const isOnline = (recordedAt: string): boolean =>
    Date.now() - dayjs.utc(recordedAt).valueOf() <= OFFLINE_AFTER_MS;

const getLatestRecord = cache(async (stationId: number) => {
    const record = await fetchLatestReadingByStation(stationId);
    return record && isOnline(record.date_created) ? record : null;
});

export const getStationReading = async (
    lng: string,
    stationId: number
): Promise<StationReading | null> => {
    const record = await getLatestRecord(stationId);
    return record && toStationReading(record, lng);
};

export const getStationConditions = cache(
    async (
        lng: string,
        stationId: number,
        includeForecast: boolean
    ): Promise<StationConditions | null> => {
        const dataService = new DataService();

        const [record, forecasts] = await Promise.all([
            getLatestRecord(stationId),
            includeForecast
                ? withFallback(
                      dataService.fetchForecastByStation(stationId),
                      [],
                      `Forecast for station ${stationId}`
                  )
                : [],
        ]);

        if (!record) {
            return null;
        }

        const station = localiseStation(record.weather_station_id, lng);
        const [frostData, environmentalData] = await Promise.all([
            station.municipality_id === null
                ? []
                : withFallback(
                      dataService.fetchFrostDataByMunicipality(station.municipality_id),
                      [],
                      `Frost data for station ${stationId}`
                  ),
            station.cluster === null
                ? []
                : withFallback(
                      dataService.fetchEnvironmentalDataByStation(station.cluster),
                      [],
                      `Environmental data for station ${stationId}`
                  ),
        ]);

        return {
            reading: toStationReading(record, lng),
            station,
            forecast: forecasts[0]?.full_forecast ?? null,
            frostLevel: frostData[0]?.frost_level ?? null,
            environment: resolveEnvironmentalConditions(environmentalData),
        };
    }
);
