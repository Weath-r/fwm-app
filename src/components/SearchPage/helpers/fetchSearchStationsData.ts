import { cache } from "react";
import { getLatestReadings } from "@/services/getLatestReadings";
import { toStationReading } from "@/helpers/stationReading";
import type { StationSearchItem, WeatherDataResponse } from "@/types";

export const fetchSearchStationsData = async (): Promise<StationSearchItem[]> => {
    const latestReadings = await getLatestReadings().catch(() => [] as WeatherDataResponse[]);

    return latestReadings.map((record) => {
        const greekReading = toStationReading(record, "el");
        const englishReading = toStationReading(record, "en");

        return {
            id: greekReading.stationId,
            temperature: greekReading.temperature,
            windSpeed: greekReading.windSpeedKmh,
            windDirection: greekReading.windDirection,
            weatherConditionIcon: greekReading.conditionIcon,
            name_el: greekReading.name,
            name_en: englishReading.name,
            prefecture_el: greekReading.prefecture.name,
            prefecture_en: englishReading.prefecture.name,
        };
    });
};

export const getCachedSearchStationsData = cache(fetchSearchStationsData);
