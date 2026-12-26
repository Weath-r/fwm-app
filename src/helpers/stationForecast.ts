import type {
    ForecastSlot,
    ForecastStructure,
    StationForecastDay,
    StationForecastHour,
} from "@/types";
import { Measurements } from "@/types/measurements";
import dayjs, { GREECE_TIMEZONE } from "@/utils/dateTimeUtils";

const SNOW_MAX_TEMPERATURE = 1.5;
const NEXT_DAY_STARTS_AT = "23:10";
const SLOT_HOURS = [0, 6, 12, 18];
const SLOT_COUNT = 4;
const HOUR_MS = 3_600_000;
const MAX_SLOT_DISTANCE_MS = 3 * HOUR_MS;

const parseGreekTime = (time: string) => dayjs.tz(time, GREECE_TIMEZONE);

const toGreekTime = (time: Date | number) => dayjs(time).tz(GREECE_TIMEZONE);

const roundToOneDecimal = (value: number): number => Math.round(value * 10) / 10;

const forecastPrecipitation = (
    hourly: ForecastStructure["hourly"],
    index: number
): StationForecastHour["precipitation"] => {
    const snow = hourly.snowfall[index] ?? 0;
    if (snow > 0 && hourly.temperature_2m[index] <= SNOW_MAX_TEMPERATURE) {
        return { value: snow, unit: Measurements.CM };
    }
    return {
        value: roundToOneDecimal((hourly.rain[index] ?? 0) + (hourly.showers[index] ?? 0)),
        unit: Measurements.MILLIMETER,
    };
};

export const buildStationForecast = (
    forecast: ForecastStructure | null | undefined,
    now: Date,
    lng: string
): StationForecastDay[] => {
    if (!forecast?.hourly.time.length) {
        return [];
    }

    const { hourly, daily } = forecast;
    const greekNow = toGreekTime(now);
    const firstDay =
        greekNow.format("HH:mm") > NEXT_DAY_STARTS_AT ? greekNow.add(1, "day") : greekNow;
    const firstDayKey = firstDay.format("YYYY-MM-DD");

    const days = new Map<string, StationForecastDay>();
    hourly.time.forEach((wireTime, index) => {
        const key = wireTime.slice(0, 10);
        if (key < firstDayKey) {
            return;
        }
        if (!days.has(key)) {
            const dailyIndex = daily.time.findIndex((date) => date.slice(0, 10) === key);
            days.set(key, {
                key,
                label: dayjs(key).locale(lng).format("ddd, DD"),
                maxTemperature: daily.temperature_2m_max[dailyIndex] ?? null,
                minTemperature: daily.temperature_2m_min[dailyIndex] ?? null,
                hours: [],
            });
        }
        days.get(key)!.hours.push({
            time: parseGreekTime(wireTime).valueOf(),
            label: wireTime.slice(11, 16),
            temperature: hourly.temperature_2m[index],
            windSpeedKmh: hourly.wind_speed_10m[index],
            windDirection: hourly.wind_direction_10m[index],
            conditionIcon: hourly.forecastIcon[index],
            precipitation: forecastPrecipitation(hourly, index),
        });
    });

    return Array.from(days.values()).map((day) => {
        const upcomingHours = day.hours.filter((hour) => hour.time >= now.getTime());
        return { ...day, hours: upcomingHours.length > 0 ? upcomingHours : day.hours.slice(-1) };
    });
};

export const buildForecastSlots = (
    forecast: ForecastStructure | null | undefined,
    now: Date
): ForecastSlot[] => {
    if (!forecast?.hourly.time.length) {
        return [];
    }

    const { hourly } = forecast;
    const hourTimes = hourly.time.map((time) => parseGreekTime(time).valueOf());
    const today = toGreekTime(now).startOf("day");
    const tomorrow = today.add(1, "day").valueOf();
    const firstSlot =
        SLOT_HOURS.map((hour) => today.hour(hour).valueOf()).find(
            (slotTime) => slotTime > now.getTime()
        ) ?? tomorrow;

    return Array.from({ length: SLOT_COUNT }, (_item, slotIndex) => {
        const slotTime = firstSlot + slotIndex * 6 * HOUR_MS;
        const distances = hourTimes.map((hourTime) => Math.abs(hourTime - slotTime));
        const closestIndex = distances.indexOf(Math.min(...distances));
        const label = toGreekTime(slotTime).format("HH:00");
        return {
            distance: distances[closestIndex],
            slot: {
                time: slotTime >= tomorrow ? `+1 ${label}` : label,
                temp: Math.round(hourly.temperature_2m[closestIndex]),
                assetId: hourly.forecastIcon[closestIndex] ?? "",
                hour: label,
            },
        };
    })
        .filter(({ distance }) => distance < MAX_SLOT_DISTANCE_MS)
        .map(({ slot }) => slot);
};
