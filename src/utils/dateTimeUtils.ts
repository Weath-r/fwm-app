import dayjs from "dayjs";
import "dayjs/locale/el";
import relativeTime from "dayjs/plugin/relativeTime";
import customParseFormat from "dayjs/plugin/customParseFormat";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(relativeTime);
dayjs.extend(customParseFormat);
dayjs.extend(utc);
dayjs.extend(timezone);

export const GREECE_TIMEZONE = "Europe/Athens";

const utcInGreeceTz = (inputDate: Date | string) => dayjs.utc(inputDate).tz(GREECE_TIMEZONE);

export const utcTimeOnlyInGreeceTz = (inputDate: Date | string): string => {
    return utcInGreeceTz(inputDate).format("HH:mm");
};

export const utcDateNoTimeInGreeceTz = (inputDate: Date | string): string => {
    return utcInGreeceTz(inputDate).format("DD/MM/YYYY");
};

export const utcDateWithTimeInGreeceTz = (inputDate: Date | string): string => {
    return utcInGreeceTz(inputDate).format("DD.MM.YY, HH:mm");
};

export async function setDayjsLocale(locale: string) {
    dayjs.locale(locale);
}

export default dayjs;

export const timeFromNowUtil = (inputDate: Date | string, lng: string): string => {
    return dayjs(inputDate).locale(lng).fromNow();
};

export const timeOnlyUtil = (inputDate: Date | string): string => {
    return dayjs(inputDate).format("HH:mm");
};

export const dayWithNameUtil = (inputDate: Date | string): string => {
    return dayjs(inputDate).format("dddd, DD MMM");
};

export const dayWithNameNoMonthUtil = (inputDate: Date | string): string => {
    return dayjs(inputDate).format("dddd, DD");
};

export const fullDateWithTime = (inputDate: Date | string): string => {
    return dayjs(inputDate).format("DD/MM/YYYY, HH:mm");
};

export const dateWithNameTime = (inputDate: Date | string): string => {
    return dayjs(inputDate).format("ddd, MMM DD, HH:mm");
};

export const dateWithMsToDay = (inputDate: number | string): string => {
    return dayjs(inputDate).format("DD/MM");
};

export const dateWithTime = (inputDate: Date | string): string => {
    return dayjs(inputDate).format("DD.MM.YY, HH:mm");
};

export const dateObjectWithMonthYear = (inputDate: string): dayjs.Dayjs => {
    return dayjs(inputDate, ["M-YYYY"]);
};

export const dateOnlyMonthYear = (inputDate: Date | string | number): string => {
    return dayjs(inputDate).format("MMM, YY");
};
