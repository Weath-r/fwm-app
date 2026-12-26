import type { Measurements } from "./measurements";

export type StationForecastHour = {
    time: number;
    label: string;
    temperature: number;
    windSpeedKmh: number;
    windDirection: number;
    conditionIcon: string;
    precipitation: {
        value: number;
        unit: Measurements;
    };
};

export type StationForecastDay = {
    key: string;
    label: string;
    maxTemperature: number | null;
    minTemperature: number | null;
    hours: StationForecastHour[];
};

export type ForecastSlot = {
    time: string;
    temp: number;
    assetId: string;
    hour: string;
};
