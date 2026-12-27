import type { FrostNight, StationFrostRecord } from "@/types";
import dayjs, { GREECE_TIMEZONE } from "@/utils/dateTimeUtils";

const NIGHT_ENDS_AT_HOUR = 10;
const KINDS = ["possible", "frost", "strong", "veryStrong"] as const;

// Nights are named after the date of their evening, so 02:00 still belongs to yesterday's.
export const getCurrentNight = (now: Date): string =>
    dayjs(now).tz(GREECE_TIMEZONE).subtract(NIGHT_ENDS_AT_HOUR, "hour").format("YYYY-MM-DD");

export const buildFrostNights = (
    records: StationFrostRecord[],
    now: Date,
    lng: string
): FrostNight[] =>
    records
        .map((record) => {
            const start = dayjs(record.frost_from).tz(GREECE_TIMEZONE);
            const end = dayjs(record.frost_to).tz(GREECE_TIMEZONE).add(1, "hour");
            return { record, start, end };
        })
        .filter(({ end }) => end.isAfter(now))
        .map(({ record, start, end }) => ({
            kind: record.air_frost_level === 0 ? "ground" : KINDS[record.frost_level - 1],
            when: !start.isAfter(now)
                ? "ongoing"
                : record.night_date === getCurrentNight(now)
                  ? "tonight"
                  : "later",
            weekday: dayjs(record.night_date).locale(lng).format("dddd"),
            from: start.format("HH:mm"),
            to: end.format("HH:mm"),
        }));
