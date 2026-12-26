export type StationReading = {
    stationId: number;
    name: string;
    urlSegment: string;
    prefecture: {
        key: string;
        name: string;
    };
    headerImageId: string | null;
    clusterId: number | null;
    temperature: number;
    temperatureChange?: number;
    humidity: number | null;
    pressure: number | null;
    rainMm: number | null;
    windSpeedKmh: number | null;
    windBeaufort: number | null;
    windDirection: number | null;
    conditionText: string;
    conditionIcon: string;
    recordedAt: string;
};
