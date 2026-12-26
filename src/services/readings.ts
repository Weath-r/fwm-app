import { MeasurementsSchema, ReadingSchema, StationReadingSchema } from "@/schemas/Readings";
import { fetchItems } from "@/services/directus";
import type { MonthReading, WeatherDataResponse, WeatherStation } from "@/types";

// Special filtering rules to gate bad results from the database.
const hasPossibleTemperature = { temperature: { _between: [-35, 50] } };

// The newest reading of each published station, with its change over the last hour.
export const fetchLatestReadings = async (): Promise<WeatherDataResponse[]> => {
    const rows = await fetchItems("weather_data", ReadingSchema, {
        filter: {
            date_created: { _between: ["$NOW(-1 hour)", "$NOW"] },
            weather_station_id: { status: { _eq: "published" } },
            ...hasPossibleTemperature,
        },
        sort: "-date_created",
    });

    const readingsByStation = new Map<number, WeatherDataResponse>();
    rows.forEach((row) => {
        const newest = readingsByStation.get(row.weather_station_id.id);
        if (newest) {
            const difference = newest.temperature - row.temperature;
            newest.temp_difference = Math.round(difference * 10) / 10;
        } else {
            readingsByStation.set(row.weather_station_id.id, { ...row });
        }
    });
    return Array.from(readingsByStation.values()).sort((first, second) =>
        first.weather_station_id.name.localeCompare(second.weather_station_id.name)
    );
};

export const fetchLatestReadingByStation = async (
    stationId: number
): Promise<(WeatherDataResponse & { weather_station_id: WeatherStation }) | null> => {
    const [reading] = await fetchItems("weather_data", StationReadingSchema, {
        filter: { weather_station_id: { id: { _eq: stationId } }, ...hasPossibleTemperature },
        sort: "-date_created",
        limit: 1,
    });
    return reading ?? null;
};

export const fetchMonthReadings = (stationId: number): Promise<MonthReading[]> =>
    fetchItems("weather_data", MeasurementsSchema, {
        filter: {
            weather_station_id: { id: { _eq: stationId } },
            date_created: { _between: ["$NOW(-1 month)", "$NOW"] },
            ...hasPossibleTemperature,
        },
        sort: "-date_created",
    });
