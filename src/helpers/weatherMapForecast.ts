import dayjs, { dayWithNameNoMonthUtil } from "@/utils/dateTimeUtils";
import { haversineDistance, predictKriging, trainKriging } from "@/utils/gisUtils";
import { convertCelciusKelvin } from "@/utils/mathUtils";
import type {
    ForecastGFSData,
    ForecastTimelineHour,
    GfsForecastObject,
    RegularGrid,
    StationForecastError,
    TerrainHeights,
    WeatherDataResponse,
} from "@/types";

// Keys are "<run time in UTC, YYYYMMDDHH>_<hours after the run>", e.g. "2026122600_008".
const FORECAST_KEY = /^(\d{10})_(\d+)$/;

export const parseForecastHours = (forecast: ForecastGFSData): ForecastTimelineHour[] =>
    Object.keys(forecast)
        .flatMap((key) => {
            const match = FORECAST_KEY.exec(key);
            if (!match) {
                return [];
            }
            const offset = Number(match[2]);
            const time = dayjs.utc(match[1], "YYYYMMDDHH").add(offset, "hour").valueOf();
            return [{ key, offset, time }];
        })
        .sort((first, second) => first.time - second.time);

export const currentForecastHour = (
    hours: ForecastTimelineHour[],
    now: Date
): ForecastTimelineHour | null =>
    hours.findLast((hour) => hour.time <= now.getTime()) ?? hours[0] ?? null;

export const forecastDayMarks = (hours: ForecastTimelineHour[]): Record<number, string> => {
    const dayLabels = hours.map((hour) => dayWithNameNoMonthUtil(new Date(hour.time)));
    return Object.fromEntries(
        hours.map((hour, index) => [
            hour.offset,
            dayLabels[index] === dayLabels[index - 1] ? "" : dayLabels[index],
        ])
    );
};

const POSSIBLE_TEMPERATURE = { min: -35, max: 50 };
const COOLING_PER_METRE = 0.0065;
const TERRAIN_EDGE_DEGREES = 0.25;
const STATION_FULL_EFFECT_KM = 50;
const STATION_NO_EFFECT_KM = 100;

const hasUsableTemperature = ({ temperature, humidity }: WeatherDataResponse): boolean =>
    typeof temperature === "number" &&
    temperature >= POSSIBLE_TEMPERATURE.min &&
    temperature <= POSSIBLE_TEMPERATURE.max &&
    humidity > 0;

export const stationForecastErrors = (
    records: WeatherDataResponse[],
    forecastAt: (lat: number, lng: number) => number
): StationForecastError[] =>
    records.filter(hasUsableTemperature).flatMap((record) => {
        const coordinates = record.weather_station_id.location?.coordinates;
        if (!coordinates) {
            return [];
        }
        const [lng, lat] = coordinates;
        return [{ lat, lng, error: forecastAt(lat, lng) - record.temperature }];
    });

export const temperatureGrid = ({ header, data }: GfsForecastObject): RegularGrid => {
    const isSouthFirst = header.la1 <= header.la2;
    const values = new Float32Array(header.nx * header.ny);
    for (let row = 0; row < header.ny; row++) {
        const sourceRow = isSouthFirst ? row : header.ny - 1 - row;
        for (let column = 0; column < header.nx; column++) {
            values[row * header.nx + column] = convertCelciusKelvin(
                data[sourceRow * header.nx + column]
            );
        }
    }
    return {
        south: Math.min(header.la1, header.la2),
        west: header.lo1,
        step: header.dx,
        columns: header.nx,
        rows: header.ny,
        values,
    };
};

const gridPosition = (coordinate: number, start: number, step: number, count: number) => {
    const position = (coordinate - start) / step;
    if (position < -1e-6 || position > count - 1 + 1e-6) {
        return null;
    }
    const index = Math.min(Math.max(Math.floor(position), 0), count - 2);
    return { index, fraction: position - index };
};

// Values between the grid points are averaged from the four around them.
// Places outside the grid are NaN.
export const resampleGrid = (
    { south, west, step, columns, rows, values }: RegularGrid,
    lats: number[],
    lngs: number[]
): Float32Array => {
    const result = new Float32Array(lats.length * lngs.length).fill(NaN);
    const columnPositions = lngs.map((lng) => gridPosition(lng, west, step, columns));
    lats.forEach((lat, latIndex) => {
        const rowPosition = gridPosition(lat, south, step, rows);
        if (!rowPosition) {
            return;
        }
        const lower = rowPosition.index * columns;
        const upper = lower + columns;
        const rowFraction = rowPosition.fraction;
        for (let lngIndex = 0; lngIndex < lngs.length; lngIndex++) {
            const columnPosition = columnPositions[lngIndex];
            if (!columnPosition) {
                continue;
            }
            const { index, fraction } = columnPosition;
            const southValue =
                values[lower + index] * (1 - fraction) + values[lower + index + 1] * fraction;
            const northValue =
                values[upper + index] * (1 - fraction) + values[upper + index + 1] * fraction;
            result[latIndex * lngs.length + lngIndex] =
                southValue * (1 - rowFraction) + northValue * rowFraction;
        }
    });
    return result;
};

// The forecast is already right for the height its own model uses, so only the
// difference between the real height and the model's height changes the temperature.
export const heightEffect = (
    { terrain, model }: TerrainHeights,
    lats: number[],
    lngs: number[]
): Float32Array => {
    const realHeights = resampleGrid(terrain, lats, lngs);
    const modelHeights = resampleGrid(model, lats, lngs);
    const north = terrain.south + (terrain.rows - 1) * terrain.step;
    const east = terrain.west + (terrain.columns - 1) * terrain.step;

    return realHeights.map((realHeight, index) => {
        const difference = realHeight - modelHeights[index];
        if (Number.isNaN(difference)) {
            return 0;
        }
        const lat = lats[Math.floor(index / lngs.length)];
        const lng = lngs[index % lngs.length];
        const edgeDistance = Math.min(
            lat - terrain.south,
            north - lat,
            lng - terrain.west,
            east - lng
        );
        const fade = Math.min(1, Math.max(0, edgeDistance / TERRAIN_EDGE_DEGREES));
        return -COOLING_PER_METRE * difference * fade;
    });
};

export const stationErrorGrid = (
    errors: StationForecastError[],
    area: Omit<RegularGrid, "values">
): RegularGrid => {
    const values = new Float32Array(area.rows * area.columns);
    if (errors.length === 0) {
        return { ...area, values };
    }
    const variogram = trainKriging({
        values: errors.map((station) => station.error),
        lons: errors.map((station) => station.lng),
        lats: errors.map((station) => station.lat),
    });
    values.forEach((_value, index) => {
        const lat = area.south + Math.floor(index / area.columns) * area.step;
        const lng = area.west + (index % area.columns) * area.step;
        const nearestStation =
            Math.min(
                ...errors.map((station) => haversineDistance(lat, lng, station.lat, station.lng))
            ) / 1000;
        const fade = Math.min(
            1,
            Math.max(
                0,
                (STATION_NO_EFFECT_KM - nearestStation) /
                    (STATION_NO_EFFECT_KM - STATION_FULL_EFFECT_KM)
            )
        );
        const error = fade > 0 ? predictKriging({ x: lng, y: lat, variogram }) * fade : 0;
        values[index] = Number.isFinite(error) ? error : 0;
    });
    return { ...area, values };
};
