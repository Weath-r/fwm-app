import { WarningSchema } from "@/schemas/Warnings";
import { fetchItems, requestDirectus } from "@/services/directus";
import type { WeatherWarnings } from "@/types";

const WARNINGS_PER_PAGE = 50;

// Active and upcoming warnings.
export const fetchUnexpiredWarnings = (): Promise<WeatherWarnings[]> =>
    fetchItems("weather_warnings", WarningSchema, { filter: { end_date: { _gt: "$NOW" } } });

export const fetchWarningsPage = async (
    page: number
): Promise<{ warnings: WeatherWarnings[]; totalPages: number }> => {
    const [warnings, count] = await Promise.all([
        fetchItems("weather_warnings", WarningSchema, {
            sort: "-date_created",
            limit: WARNINGS_PER_PAGE,
            page,
        }),
        requestDirectus("items/weather_warnings?aggregate[countDistinct]=id"),
    ]);
    return {
        warnings,
        totalPages: Math.ceil(Number(count.data[0].countDistinct.id) / WARNINGS_PER_PAGE),
    };
};
