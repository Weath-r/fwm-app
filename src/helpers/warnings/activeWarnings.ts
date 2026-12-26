import dayjs from "@/utils/dateTimeUtils";
import { translatedContent } from "@/utils/transformTranslations";
import type { GroupedWarnings, WeatherWarnings } from "@/types";

const translatedLabel = (
    item: Parameters<typeof translatedContent>[0]["data"][number],
    lng: string
): string => translatedContent({ data: [item], selectedLanguage: lng })[0].label;

export const localiseWarning = (warning: WeatherWarnings, lng: string): WeatherWarnings => ({
    ...warning,
    hazard_id: { ...warning.hazard_id, label: translatedLabel(warning.hazard_id, lng) },
    level_id: { ...warning.level_id, label: translatedLabel(warning.level_id, lng) },
    warning_location_id: {
        ...warning.warning_location_id,
        label: translatedLabel(warning.warning_location_id, lng),
    },
});

export const warningDescription = (warning: WeatherWarnings, lng: string): string =>
    (lng === "en" ? warning.description_en : null) ?? warning.description_el ?? "";

const isActive = (warning: WeatherWarnings, now: Date): boolean =>
    dayjs.utc(warning.start_date).valueOf() <= now.getTime() &&
    dayjs.utc(warning.end_date).valueOf() > now.getTime();

export const groupActiveWarningsByRegion = (
    warnings: WeatherWarnings[],
    lng: string,
    now: Date
): GroupedWarnings[] => {
    const warningsByRegion = new Map<string, WeatherWarnings[]>();
    warnings
        .filter((warning) => isActive(warning, now))
        .map((warning) => localiseWarning(warning, lng))
        .sort((first, second) => second.level_id.id - first.level_id.id)
        .forEach((warning) => {
            const region = warning.warning_location_id.value;
            warningsByRegion.set(region, [...(warningsByRegion.get(region) ?? []), warning]);
        });

    return Array.from(warningsByRegion.values())
        .map((regionWarnings) => {
            const [mostSevere] = regionWarnings;
            const { value, label, geojson, order } = mostSevere.warning_location_id;
            return {
                assetName: value,
                location: label,
                geojson,
                order: order ?? Number.MAX_SAFE_INTEGER,
                warningLevel: mostSevere.level_id,
                warnings: regionWarnings,
            };
        })
        .sort((first, second) => first.order - second.order);
};
