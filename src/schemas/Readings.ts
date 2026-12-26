import { z } from "zod";
import { LocationSchema } from "@/schemas/Stations";
import { TranslationsSchema } from "@/schemas/translations";

const measurement = z.number().nullable();
// Stations that lose a sensor report 0 for these, which is never a real value.
const nonZeroMeasurement = measurement.transform((value) => value || null);

export const MeasurementsSchema = z.object({
    date_created: z.string(),
    temperature: z.number(),
    humidity: nonZeroMeasurement,
    barometer: nonZeroMeasurement,
    percipitation: measurement,
    rainrate: measurement,
    windspd: measurement,
    winddir: measurement,
});

const ReadingStationSchema = z.object({
    id: z.number(),
    name: z.string().min(1),
    website_url: z.string().nullable(),
    header_bg: z.string().nullable(),
    cluster: z.number().nullable(),
    location: LocationSchema.nullable(),
    translations: TranslationsSchema.nullable(),
    prefecture_id: z.object({
        label: z.string().min(1),
        translations: TranslationsSchema.nullable(),
    }),
});

const StationDetailsSchema = ReadingStationSchema.extend({
    elevation: z.number().nullable(),
    climatology_location_id: z.number().nullable(),
    municipality_id: z.number().nullable(),
    station_type: z.object({ label: z.string(), value: z.string() }).nullable(),
});

export const ReadingSchema = MeasurementsSchema.extend({
    weather_condition: z.string().nullable(),
    weather_condition_icon: z.string().nullable(),
    weather_station_id: ReadingStationSchema,
});

export const StationReadingSchema = ReadingSchema.extend({
    weather_station_id: StationDetailsSchema,
});
