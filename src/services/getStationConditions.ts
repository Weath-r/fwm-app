import "server-only";
import { cache } from "react";
import { fetchStationForecast } from "@/services/forecasts";
import { fetchLatestReadingByStation } from "@/services/readings";
import { fetchEnvironment, fetchStationFrost } from "@/services/stations";
import { buildFrostNights, getCurrentNight } from "@/helpers/stationFrost";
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
        const [record, forecast] = await Promise.all([
            getLatestRecord(stationId),
            includeForecast
                ? withFallback(
                      fetchStationForecast(stationId),
                      null,
                      `Forecast for station ${stationId}`
                  )
                : null,
        ]);

        if (!record) {
            return null;
        }

        const station = localiseStation(record.weather_station_id, lng);
        const now = new Date();
        const [frostRecords, environmentalData] = await Promise.all([
            withFallback(
                fetchStationFrost(stationId, getCurrentNight(now)),
                [],
                `Frost data for station ${stationId}`
            ),
            station.cluster === null
                ? []
                : withFallback(
                      fetchEnvironment(station.cluster),
                      [],
                      `Environmental data for station ${stationId}`
                  ),
        ]);

        return {
            reading: toStationReading(record, lng),
            station,
            forecast,
            frostNights: buildFrostNights(frostRecords, now, lng),
            environment: resolveEnvironmentalConditions(environmentalData),
        };
    }
);
