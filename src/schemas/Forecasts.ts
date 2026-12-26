import { z } from "zod";
import { jsonColumn } from "@/schemas/directusFields";

const texts = z.array(z.string());
const numbers = z.array(z.number());

export const StationForecastSchema = z.object({
    full_forecast: jsonColumn(
        z.object({
            hourly: z.object({
                time: texts,
                temperature_2m: numbers,
                forecastIcon: texts,
                wind_speed_10m: numbers,
                wind_direction_10m: numbers,
                rain: numbers,
                showers: numbers,
                snowfall: numbers,
            }),
            daily: z.object({
                time: texts,
                temperature_2m_max: numbers,
                temperature_2m_min: numbers,
            }),
        })
    ),
});

// One GFS file: a list of grids (temperature, then wind U and V) per forecast hour.
// The numbers themselves are not checked, because there are about 200,000 of them.
export const GfsForecastSchema = z.record(
    z.string(),
    z.array(
        z.looseObject({
            header: z.looseObject({
                lo1: z.number(),
                la1: z.number(),
                la2: z.number(),
                dx: z.number(),
                dy: z.number(),
                nx: z.number(),
                ny: z.number(),
            }),
            data: z.custom<number[]>(Array.isArray),
        })
    )
);
