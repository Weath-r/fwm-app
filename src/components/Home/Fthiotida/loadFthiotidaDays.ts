import "server-only";
import { getFthiotidaForecasts } from "@/services/getFthiotidaForecasts";
import { getStationDailyForecasts } from "@/services/getIconEuForecasts";
import { GREECE_TIMEZONE } from "@/utils/dateTimeUtils";
import {
    greekDate,
    selectForecastDays,
    type FthiotidaForecastDay,
    type ForecastSource,
} from "@/helpers/fthiotida/forecastDays";
import { buildIconEuDay, ICON_EU_STATION_IDS } from "@/helpers/fthiotida/iconEuForecast";
import { buildDayModel } from "@/helpers/fthiotida/sectionModel";
import type { FthiotidaDay } from "./FthiotidaSectionView";

export type FthiotidaDays = {
    today: FthiotidaDay | null;
    tomorrow: FthiotidaDay | null;
};

const formatForecastDate = (forecastDate: string, lng: string): string =>
    new Intl.DateTimeFormat(lng === "el" ? "el-GR" : "en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: GREECE_TIMEZONE,
    }).format(new Date(`${forecastDate}T12:00:00Z`));

const toDay = (
    day: FthiotidaForecastDay | null,
    lng: string,
    source: ForecastSource
): FthiotidaDay | null =>
    day && {
        dateLabel: formatForecastDate(day.forecastDate, lng),
        model: buildDayModel(day),
        source,
    };

const getIconEuToday = async (): Promise<FthiotidaForecastDay | null> => {
    const forecasts = await getStationDailyForecasts(ICON_EU_STATION_IDS);
    return buildIconEuDay({ forecasts, forecastDate: greekDate() });
};

export const loadFthiotidaDays = async (lng: string): Promise<FthiotidaDays> => {
    const days = await getFthiotidaForecasts().catch(() => []);
    const { today, tomorrow } = selectForecastDays(days);
    const iconEuToday = today ? null : await getIconEuToday().catch(() => null);
    return {
        today: toDay(today, lng, "meteogroup") ?? toDay(iconEuToday, lng, "iconEu"),
        tomorrow: toDay(tomorrow, lng, "meteogroup"),
    };
};
