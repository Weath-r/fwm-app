import { DataService } from "@/services/DataService";
import { stationUrlSegment } from "@/helpers/stationUrlSegment";

const STATION_URL_SEGMENTS_TTL_MS = 10 * 60 * 1000;

let cachedUrlSegments: { urlSegments: Map<number, string>; expiresAt: number } | null = null;
let pendingRequest: Promise<Map<number, string>> | null = null;

const loadStationUrlSegments = async (): Promise<Map<number, string>> => {
    const stations = await new DataService().fetchWeatherStations();
    return new Map(stations.map((station) => [station.id, stationUrlSegment(station)]));
};

export const getStationUrlSegments = async (): Promise<Map<number, string> | null> => {
    if (cachedUrlSegments && cachedUrlSegments.expiresAt > Date.now()) {
        return cachedUrlSegments.urlSegments;
    }

    pendingRequest ??= loadStationUrlSegments().finally(() => {
        pendingRequest = null;
    });

    try {
        const urlSegments = await pendingRequest;
        cachedUrlSegments = { urlSegments, expiresAt: Date.now() + STATION_URL_SEGMENTS_TTL_MS };
        return urlSegments;
    } catch (error) {
        console.error("Failed to load station URL segments:", error);
        return cachedUrlSegments?.urlSegments ?? null;
    }
};
