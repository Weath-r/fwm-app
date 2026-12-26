import dayjs, { GREECE_TIMEZONE } from "@/utils/dateTimeUtils";
import {
    FthiotidaForecastEntrySchema,
    type FthiotidaForecastEntry,
    type FthiotidaForecastRecord,
} from "@/schemas/FthiotidaForecasts";

export type FthiotidaForecastDay = {
    id: number;
    forecastDate: string;
    entries: Record<string, FthiotidaForecastEntry>;
};

export type ForecastSource = "meteogroup" | "iconEu";

export type FthiotidaForecastSelection = {
    today: FthiotidaForecastDay | null;
    tomorrow: FthiotidaForecastDay | null;
};

const toIsoDate = (date: string): string | null => {
    const parsed = dayjs(date, "DD/MM/YYYY", true);
    return parsed.isValid() ? parsed.format("YYYY-MM-DD") : null;
};

const parseEntries = (data: Record<string, unknown>): Record<string, FthiotidaForecastEntry> =>
    Object.fromEntries(
        Object.entries(data).flatMap(([key, value]) => {
            const result = FthiotidaForecastEntrySchema.safeParse(value);
            return result.success ? [[key, result.data]] : [];
        })
    );

export const parseForecastRecords = (
    records: FthiotidaForecastRecord[]
): FthiotidaForecastDay[] => {
    const newestByDate = new Map<string, FthiotidaForecastDay>();
    records.forEach(({ id, forecast }) => {
        const forecastDate = toIsoDate(forecast.dates.forecast_date);
        if (!forecastDate) {
            return;
        }
        const existing = newestByDate.get(forecastDate);
        if (!existing || existing.id < id) {
            newestByDate.set(forecastDate, {
                id,
                forecastDate,
                entries: parseEntries(forecast.data),
            });
        }
    });
    return Array.from(newestByDate.values()).sort((first, second) =>
        second.forecastDate.localeCompare(first.forecastDate)
    );
};

export const greekDate = (now: Date = new Date(), offsetDays = 0): string =>
    dayjs(now).tz(GREECE_TIMEZONE).add(offsetDays, "day").format("YYYY-MM-DD");

export const selectForecastDays = (
    days: FthiotidaForecastDay[],
    now: Date = new Date()
): FthiotidaForecastSelection => {
    const findDay = (date: string) => days.find((day) => day.forecastDate === date) ?? null;
    return {
        today: findDay(greekDate(now)),
        tomorrow: findDay(greekDate(now, 1)),
    };
};
