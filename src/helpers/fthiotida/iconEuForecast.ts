import type { FthiotidaForecastEntry, StationDailyForecast } from "@/schemas/FthiotidaForecasts";
import { kmhToBeaufort } from "@/utils/weatherConvertUnits";
import { FTHIOTIDA_AREAS, type FthiotidaAreaDefinition, type FthiotidaAreaKey } from "./areas";
import type { FthiotidaForecastDay } from "./forecastDays";

type StationDay = {
    high?: number;
    low?: number;
    icon?: string;
    windSpeedKmh?: number;
    windDirection?: number;
    precipProbability?: number;
};

type IconEuDayInput = {
    forecasts: StationDailyForecast[];
    forecastDate: string;
};

const ICON_EU_CONDITIONS: Record<string, string> = {
    "0f4421da-795d-42d4-922c-397c6e7826c7": "sunny",
    "cdb6b349-dc7e-48d5-a426-056200f2fc75": "intermittent_clouds",
    "a4af7659-8beb-4dae-8360-e4fba564b6d4": "partly_sunny",
    "1a271cf4-39f2-42a3-836c-09d8a5b429e6": "cloudy",
    "7f10d1ae-398b-4fe4-9121-bd29a961a1c4": "fog",
    "84d36cc4-8f50-4ea8-8165-590ab377d79d": "showers",
    "e3102b0c-7cc4-4b4f-a71e-831e38493521": "rain",
    "004cc83a-c392-43ef-a5ed-ac5745fd5db4": "t-storms",
    "2c67555c-edc9-4ef4-a3c3-35a8c6c8b247": "flurries",
};

const AREA_KEYS = Object.keys(FTHIOTIDA_AREAS) as FthiotidaAreaKey[];

export const ICON_EU_STATION_IDS: number[] = Array.from(
    new Set(
        AREA_KEYS.flatMap(
            (key) => (FTHIOTIDA_AREAS[key] as FthiotidaAreaDefinition).iconEuStations ?? []
        )
    )
);

const defined = (value: number | null | undefined): number | undefined => value ?? undefined;

const roundDefined = (value: number | null | undefined): number | undefined =>
    value === null || value === undefined ? undefined : Math.round(value);

const stationDay = (forecast: StationDailyForecast, forecastDate: string): StationDay | null => {
    const { daily } = forecast.full_forecast;
    const index = daily.time.indexOf(forecastDate);
    if (index === -1) {
        return null;
    }
    return {
        high: roundDefined(daily.temperature_2m_max[index]),
        low: roundDefined(daily.temperature_2m_min[index]),
        icon: daily.forecastIcon[index] ?? undefined,
        windSpeedKmh: defined(daily.wind_speed_10m_max[index]),
        windDirection: roundDefined(daily.wind_direction_10m_dominant[index]),
        precipProbability: roundDefined(daily.precipitation_probability_max?.[index]),
    };
};

export const buildIconEuDay = ({
    forecasts,
    forecastDate,
}: IconEuDayInput): FthiotidaForecastDay | null => {
    const forecastByStation = new Map<number, StationDailyForecast>();
    forecasts.forEach((forecast) => {
        if (!forecastByStation.has(forecast.station_id)) {
            forecastByStation.set(forecast.station_id, forecast);
        }
    });
    const firstStationDay = (stationIds: readonly number[]): StationDay | null => {
        for (const stationId of stationIds) {
            const forecast = forecastByStation.get(stationId);
            const day = forecast && stationDay(forecast, forecastDate);
            if (day) {
                return day;
            }
        }
        return null;
    };

    const entries: Record<string, FthiotidaForecastEntry> = {};
    let hasAreaForecast = false;
    AREA_KEYS.forEach((key) => {
        const definition: FthiotidaAreaDefinition = FTHIOTIDA_AREAS[key];
        if (!definition.location || !definition.iconEuStations) {
            return;
        }
        const day = firstStationDay(definition.iconEuStations);
        if (definition.role === "wind") {
            if (day?.windSpeedKmh !== undefined && day.windDirection !== undefined) {
                entries[key] = {
                    location: definition.location,
                    wmax: kmhToBeaufort(day.windSpeedKmh),
                    windDirection: day.windDirection,
                };
            }
            return;
        }
        if (!day) {
            entries[key] = { location: definition.location };
            return;
        }
        hasAreaForecast = true;
        const conditionValue = day.icon ? ICON_EU_CONDITIONS[day.icon] : undefined;
        entries[key] = {
            location: definition.location,
            tmax: day.high,
            tmin: day.low,
            weatherConditions: conditionValue
                ? { value: conditionValue, icon: day.icon }
                : undefined,
            precipProbability: day.precipProbability,
        };
    });

    return hasAreaForecast ? { id: 0, forecastDate, entries } : null;
};
