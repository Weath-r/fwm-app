export type StationReading = {
    stationId: number;
    name: string;
    urlSegment: string;
    prefecture: {
        key: string;
        name: string;
    };
    headerImageId: string;
    clusterId: number;
    temperature: number;
    temperatureChange?: number;
    humidity: number;
    pressure: number;
    rainMm: number | null;
    windSpeedKmh: number;
    windBeaufort: number;
    windDirection: number;
    conditionText: string;
    conditionIcon: string;
    recordedAt: string;
};
