import dayjs, { GREECE_TIMEZONE } from "@/utils/dateTimeUtils";
import { warningDescription } from "@/helpers/warnings/activeWarnings";
import { WeatherWarnings } from "@/types";

const PRIORITY_REGION = "sterea";
const MAX_SUMMARY_ROWS = 4;
const MAX_FEATURED_ITEMS = 2;
const CHAINED_GAP_MS = 60 * 1000;
const LETTERS = "A-Za-z\\u0370-\\u03FF\\u1F00-\\u1FFF";
const UPPERCASE = "A-Z\\u0386\\u0388-\\u038F\\u0391-\\u03A9";
// EMY's call to action is an uppercase phrase such as "ΕΝΗΜΕΡΩΘΕΙΤΕ" or "BE AWARE".
const CALL_TO_ACTION = new RegExp(
    `(^|[^${LETTERS}])((?:[${UPPERCASE}]{2,}\\s+)*[${UPPERCASE}]{4,})(?![${LETTERS}])`
);

export type WarningMoment = {
    day: "today" | "tomorrow" | "other";
    date: string;
    time: string;
    isMidnight: boolean;
};

export type WarningWindow = {
    start: WarningMoment;
    end: WarningMoment;
    isActive: boolean;
};

export type RegionWindow = WarningWindow & { region: string };

export type HomepageWarningItem = {
    key: string;
    hazard: { label: string; asset: string };
    level: { id: number; label: string; color: string };
    regions: string[];
    isActive: boolean;
    window: WarningWindow | null;
    regionWindows: RegionWindow[];
    excerpt: string;
};

export type HomepageWarningsModel =
    | { mode: "empty" }
    | {
          mode: "featured";
          items: HomepageWarningItem[];
          lastUpdated: WarningMoment;
      }
    | {
          mode: "summary";
          items: HomepageWarningItem[];
          hiddenCount: number;
          summary: {
              level: { id: number; label: string; color: string };
              hazardCount: number;
              regions: string[];
              commonEnd: WarningMoment | null;
          };
          lastUpdated: WarningMoment;
      };

type RegionSpan = {
    regionValue: string;
    regionLabel: string;
    regionOrder: number;
    startMs: number;
    endMs: number;
};

type ItemDraft = {
    warning: WeatherWarnings;
    spans: RegionSpan[];
};

const toGreeceTz = (value: Date | string | number) => dayjs.utc(value).tz(GREECE_TIMEZONE);

function toMoment(epochMs: number, nowMs: number, isEnd: boolean): WarningMoment {
    let moment = toGreeceTz(epochMs);
    const isMidnight = isEnd && moment.format("HH:mm") === "00:00";
    if (isMidnight) {
        moment = moment.subtract(1, "day");
    }
    const dayOffset = moment.startOf("day").diff(toGreeceTz(nowMs).startOf("day"), "day");
    return {
        day: dayOffset === 0 ? "today" : dayOffset === 1 ? "tomorrow" : "other",
        date: moment.format("D/M"),
        time: isMidnight ? "00:00" : moment.format("HH:mm"),
        isMidnight,
    };
}

function regionRank(span: Pick<RegionSpan, "regionValue" | "regionOrder">): number {
    return span.regionValue === PRIORITY_REGION ? -1 : span.regionOrder;
}

export function extractExcerpt(description: string): string {
    const text = description.replace(/\s+/g, " ").trim();
    const callToAction = CALL_TO_ACTION.exec(text);
    const excerpt = callToAction
        ? text.slice(0, callToAction.index + callToAction[1].length).trim()
        : "";
    return excerpt || text;
}

function mergeSpans(spans: RegionSpan[]): RegionSpan[] {
    const sorted = [...spans].sort((first, second) => first.startMs - second.startMs);
    return sorted.reduce<RegionSpan[]>((merged, span) => {
        const previous = merged[merged.length - 1];
        if (previous && span.startMs <= previous.endMs + CHAINED_GAP_MS) {
            previous.endMs = Math.max(previous.endMs, span.endMs);
        } else {
            merged.push({ ...span });
        }
        return merged;
    }, []);
}

function hazardKey(warning: WeatherWarnings): string {
    return `${warning.hazard_id.asset || warning.hazard_id.label}|${warning.level_id.id}`;
}

function draftItems(warnings: WeatherWarnings[]): ItemDraft[] {
    const spansByHazardRegion = new Map<
        string,
        { warning: WeatherWarnings; spans: RegionSpan[] }
    >();
    warnings.forEach((warning) => {
        const location = warning.warning_location_id;
        const key = `${hazardKey(warning)}|${location.value}`;
        const entry = spansByHazardRegion.get(key) ?? { warning, spans: [] };
        entry.spans.push({
            regionValue: location.value,
            regionLabel: location.label,
            regionOrder: location.order ?? Number.MAX_SAFE_INTEGER,
            startMs: dayjs.utc(warning.start_date).valueOf(),
            endMs: dayjs.utc(warning.end_date).valueOf(),
        });
        spansByHazardRegion.set(key, entry);
    });

    const drafts: ItemDraft[] = [];
    const draftsByHazard = new Map<string, ItemDraft[]>();
    spansByHazardRegion.forEach(({ warning, spans }) => {
        mergeSpans(spans).forEach((span) => {
            const key = hazardKey(warning);
            const candidates = draftsByHazard.get(key) ?? [];
            const target = candidates.find(
                (draft) =>
                    !draft.spans.some((existing) => existing.regionValue === span.regionValue)
            );
            if (target) {
                target.spans.push(span);
            } else {
                const draft = { warning, spans: [span] };
                candidates.push(draft);
                drafts.push(draft);
            }
            draftsByHazard.set(key, candidates);
        });
    });
    return drafts;
}

function toItem(draft: ItemDraft, nowMs: number, language: string): HomepageWarningItem {
    const spans = [...draft.spans].sort((first, second) => regionRank(first) - regionRank(second));
    const regionWindows: RegionWindow[] = spans.map((span) => ({
        region: span.regionLabel,
        start: toMoment(span.startMs, nowMs, false),
        end: toMoment(span.endMs, nowMs, true),
        isActive: span.startMs <= nowMs,
    }));
    const allActive = regionWindows.every((regionWindow) => regionWindow.isActive);
    const sharesWindow = spans.every(
        (span) => span.endMs === spans[0].endMs && (allActive || span.startMs === spans[0].startMs)
    );
    const { warning } = draft;
    return {
        key: `${hazardKey(warning)}|${spans.map((span) => `${span.regionValue}@${span.startMs}`).join(",")}`,
        hazard: { label: warning.hazard_id.label, asset: warning.hazard_id.asset },
        level: {
            id: warning.level_id.id,
            label: warning.level_id.label,
            color: warning.level_id.color,
        },
        regions: spans.map((span) => span.regionLabel),
        isActive: regionWindows.some((regionWindow) => regionWindow.isActive),
        window: sharesWindow ? regionWindows[0] : null,
        regionWindows,
        excerpt: extractExcerpt(warningDescription(warning, language)),
    };
}

function latestEndMs(draft: ItemDraft): number {
    return Math.max(...draft.spans.map((span) => span.endMs));
}

export function buildHomepageWarnings(
    warnings: WeatherWarnings[],
    now: Date,
    language: string
): HomepageWarningsModel {
    const nowMs = now.getTime();
    const current = warnings.filter(
        (warning) => warning.level_id.id >= 1 && dayjs.utc(warning.end_date).valueOf() > nowMs
    );
    if (current.length === 0) {
        return { mode: "empty" };
    }

    const drafts = draftItems(current);
    const isDraftActive = (draft: ItemDraft) => draft.spans.some((span) => span.startMs <= nowMs);
    const bySeverity = (first: ItemDraft, second: ItemDraft) =>
        second.warning.level_id.id - first.warning.level_id.id ||
        Number(isDraftActive(second)) - Number(isDraftActive(first)) ||
        latestEndMs(first) - latestEndMs(second);

    const lastUpdatedMs = Math.max(
        ...current.map((warning) => dayjs.utc(warning.date_created).valueOf())
    );
    const lastUpdated = toMoment(lastUpdatedMs, nowMs, false);

    if (drafts.length <= MAX_FEATURED_ITEMS) {
        const hasPriorityRegion = (draft: ItemDraft) =>
            draft.spans.some((span) => span.regionValue === PRIORITY_REGION);
        const ordered = [...drafts].sort(
            (first, second) =>
                Number(hasPriorityRegion(second)) - Number(hasPriorityRegion(first)) ||
                bySeverity(first, second)
        );
        return {
            mode: "featured",
            items: ordered.map((draft) => toItem(draft, nowMs, language)),
            lastUpdated,
        };
    }

    const ordered = [...drafts].sort(bySeverity);
    const items = ordered.map((draft) => toItem(draft, nowMs, language));
    const allSpans = ordered.flatMap((draft) => draft.spans);
    const regions = Array.from(new Map(allSpans.map((span) => [span.regionValue, span])).values())
        .sort((first, second) => regionRank(first) - regionRank(second))
        .map((span) => span.regionLabel);
    const endTimes = new Set(allSpans.map((span) => span.endMs));
    const allActive = allSpans.every((span) => span.startMs <= nowMs);

    return {
        mode: "summary",
        items: items.slice(0, MAX_SUMMARY_ROWS),
        hiddenCount: Math.max(0, items.length - MAX_SUMMARY_ROWS),
        summary: {
            level: items[0].level,
            hazardCount: new Set(ordered.map((draft) => draft.warning.hazard_id.asset)).size,
            regions,
            commonEnd:
                allActive && endTimes.size === 1 ? toMoment(allSpans[0].endMs, nowMs, true) : null,
        },
        lastUpdated,
    };
}
