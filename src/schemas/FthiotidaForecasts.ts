import { z } from "zod";
import { jsonColumn } from "@/schemas/directusFields";

const optionalNumber = z.preprocess((value) => {
    if (value === null || value === undefined || value === "") {
        return undefined;
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
}, z.number().optional());

const WeatherConditionSchema = z.looseObject({
    icon: z.string().optional(),
    label: z.string().optional(),
    value: z.string(),
});

export const FthiotidaForecastEntrySchema = z.looseObject({
    location: z.tuple([z.number(), z.number()]).optional().catch(undefined),
    tmax: optionalNumber,
    tmin: optionalNumber,
    weatherConditions: WeatherConditionSchema.optional().catch(undefined),
    precipProbability: optionalNumber,
    snow: optionalNumber,
    wmin: optionalNumber,
    wmax: optionalNumber,
    windDirection: optionalNumber,
});

export const FthiotidaForecastRecordSchema = z.object({
    id: z.number(),
    forecast: jsonColumn(
        z.object({
            dates: z.looseObject({
                forecast_date: z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/),
            }),
            data: z.record(z.string(), z.unknown()),
        })
    ),
});

export type FthiotidaForecastRecord = z.infer<typeof FthiotidaForecastRecordSchema>;

export type FthiotidaForecastEntry = z.infer<typeof FthiotidaForecastEntrySchema>;

const nullableNumbers = z.array(z.number().nullable());

export const StationDailyForecastSchema = z.object({
    station_id: z.number(),
    full_forecast: jsonColumn(
        z.object({
            daily: z.object({
                time: z.array(z.string()),
                temperature_2m_max: nullableNumbers,
                temperature_2m_min: nullableNumbers,
                forecastIcon: z.array(z.string().nullable()),
                wind_speed_10m_max: nullableNumbers,
                wind_direction_10m_dominant: nullableNumbers,
                precipitation_probability_max: nullableNumbers.optional(),
            }),
        })
    ),
});

export type StationDailyForecast = z.infer<typeof StationDailyForecastSchema>;
