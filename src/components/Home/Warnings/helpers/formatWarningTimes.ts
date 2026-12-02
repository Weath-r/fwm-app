import type { WarningMoment, WarningWindow } from "./buildHomepageWarnings";

type Translate = (key: string, options?: Record<string, unknown>) => string;

const RAW = { interpolation: { escapeValue: false } };

const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase() + text.slice(1);

function dayLabel(moment: WarningMoment, t: Translate): string {
    if (moment.day === "today") return t("warnings.today");
    if (moment.day === "tomorrow") return t("warnings.tomorrow");
    return moment.date;
}

function clockLabel(moment: WarningMoment, t: Translate): string {
    return moment.isMidnight ? t("warnings.midnight") : moment.time;
}

function dayAndClock(moment: WarningMoment, t: Translate): string {
    return `${dayLabel(moment, t)} ${clockLabel(moment, t)}`;
}

export function formatUntil(end: WarningMoment, t: Translate): string {
    const time = end.day === "today" ? clockLabel(end, t) : dayAndClock(end, t);
    return t("warnings.until", { time, ...RAW });
}

export function formatRange(start: WarningMoment, end: WarningMoment, t: Translate): string {
    const sameDay = start.day === end.day && start.date === end.date;
    const endText = sameDay ? clockLabel(end, t) : dayAndClock(end, t);
    return `${capitalize(dayLabel(start, t))} ${start.time} – ${endText}`;
}

export function formatWindow(window: WarningWindow, t: Translate): string {
    return window.isActive ? formatUntil(window.end, t) : formatRange(window.start, window.end, t);
}

export function formatLastUpdated(moment: WarningMoment, t: Translate): string {
    const time = moment.day === "today" ? moment.time : `${moment.date} ${moment.time}`;
    return t("warnings.lastUpdated", { time, ...RAW });
}

export function joinRegions(regions: string[], t: Translate): string {
    if (regions.length < 2) return regions.join("");
    return `${regions.slice(0, -1).join(", ")} ${t("warnings.and")} ${regions[regions.length - 1]}`;
}
