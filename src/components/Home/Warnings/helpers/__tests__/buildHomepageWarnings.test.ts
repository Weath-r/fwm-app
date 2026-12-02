import { WeatherWarnings } from "@/types";
import { buildHomepageWarnings, extractExcerpt } from "../buildHomepageWarnings";
import { formatLastUpdated, formatRange, formatUntil, formatWindow } from "../formatWarningTimes";

const LEVELS = {
    1: { id: 1, label: "Μέτριο", color: "#FFDB00", translations: [] },
    2: { id: 2, label: "Σοβαρό", color: "#FF8F00", translations: [] },
    3: { id: 3, label: "Ακραίο", color: "#ED2B2A", translations: [] },
};
const REGIONS = {
    sterea: { label: "Ανατολική Στερεά", value: "sterea", order: 1, geojson: "", translations: [] },
    thessalia: { label: "Θεσσαλία", value: "thessalia", order: 2, geojson: "", translations: [] },
};
const HAZARDS = {
    storm: { id: 1, label: "Καταιγίδες", asset: "storm-asset", translations: [] },
    rain: { id: 2, label: "Έντονη βροχή", asset: "rain-asset", translations: [] },
    wind: { id: 3, label: "Ισχυρός άνεμος", asset: "wind-asset", translations: [] },
    snow: { id: 4, label: "Χιόνι/πάγος", asset: "snow-asset", translations: [] },
};

function makeWarning(
    id: number,
    hazard: keyof typeof HAZARDS,
    level: keyof typeof LEVELS,
    region: keyof typeof REGIONS,
    start: string,
    end: string,
    created: string,
    description = "Τοπικά θυελλώδεις άνεμοι έντασης 8 μποφόρ. ΕΝΗΜΕΡΩΘΕΙΤΕ για αντικείμενα."
): WeatherWarnings {
    return {
        id,
        date_created: created as unknown as Date,
        meteoalarm_warning_id: `meteoalarm-${id}`,
        start_date: start as unknown as Date,
        end_date: end as unknown as Date,
        description_en: description,
        description_el: description,
        instruction_en: "",
        instruction_el: "",
        warning_location_id: REGIONS[region],
        level_id: LEVELS[level],
        hazard_id: HAZARDS[hazard],
    };
}

// Real EMY records 1224-1232; start/end are stored as UTC without an offset suffix.
const STORM_DAY = [
    makeWarning(
        1224,
        "storm",
        3,
        "sterea",
        "2026-11-28T22:01:00",
        "2026-11-29T22:00:00",
        "2026-11-28T19:50:00.952Z"
    ),
    makeWarning(
        1225,
        "rain",
        3,
        "sterea",
        "2026-11-28T22:01:00",
        "2026-11-29T22:00:00",
        "2026-11-28T19:50:01.178Z"
    ),
    makeWarning(
        1226,
        "storm",
        3,
        "thessalia",
        "2026-11-28T22:01:00",
        "2026-11-29T22:00:00",
        "2026-11-28T19:50:01.613Z"
    ),
    makeWarning(
        1227,
        "rain",
        3,
        "thessalia",
        "2026-11-28T22:01:00",
        "2026-11-29T22:00:00",
        "2026-11-28T19:50:02.374Z"
    ),
    makeWarning(
        1228,
        "wind",
        2,
        "thessalia",
        "2026-11-28T22:00:00",
        "2026-11-29T04:00:00",
        "2026-11-28T19:50:02.986Z"
    ),
    makeWarning(
        1229,
        "snow",
        2,
        "thessalia",
        "2026-11-29T00:00:00",
        "2026-11-29T22:00:00",
        "2026-11-28T21:50:00.866Z"
    ),
    makeWarning(
        1230,
        "wind",
        2,
        "sterea",
        "2026-11-29T04:00:00",
        "2026-11-29T06:00:00",
        "2026-11-29T01:50:02.378Z"
    ),
    makeWarning(
        1231,
        "wind",
        3,
        "thessalia",
        "2026-11-29T04:01:00",
        "2026-11-29T22:00:00",
        "2026-11-29T01:50:02.692Z"
    ),
    makeWarning(
        1232,
        "wind",
        3,
        "sterea",
        "2026-11-29T06:01:00",
        "2026-11-29T22:00:00",
        "2026-11-29T03:50:01.525Z"
    ),
];

const TRANSLATIONS: Record<string, string> = {
    "warnings.today": "σήμερα",
    "warnings.tomorrow": "αύριο",
    "warnings.midnight": "τα μεσάνυχτα",
    "warnings.until": "έως {{time}}",
    "warnings.lastUpdated": "ΕΜΥ - τελευταία ενημέρωση {{time}}",
};
const translate = (key: string, options?: Record<string, unknown>) =>
    (TRANSLATIONS[key] ?? key).replace("{{time}}", String(options?.time ?? ""));

describe("buildHomepageWarnings", () => {
    it("returns the empty mode when nothing is active or upcoming", () => {
        const model = buildHomepageWarnings(STORM_DAY, new Date("2026-11-30T08:00:00Z"), "el");
        expect(model.mode).toBe("empty");
    });

    it("merges the busy storm day into one row per hazard and level", () => {
        const model = buildHomepageWarnings(STORM_DAY, new Date("2026-11-29T08:00:00Z"), "el");
        if (model.mode !== "summary") throw new Error(`unexpected mode ${model.mode}`);

        expect(model.items.map((item) => `${item.hazard.label} ${item.level.label}`)).toEqual([
            "Καταιγίδες Ακραίο",
            "Έντονη βροχή Ακραίο",
            "Ισχυρός άνεμος Ακραίο",
            "Χιόνι/πάγος Σοβαρό",
        ]);
        expect(model.items[0].regions).toEqual(["Ανατολική Στερεά", "Θεσσαλία"]);
        expect(model.items[2].window).not.toBeNull();
        expect(model.hiddenCount).toBe(0);
        expect(model.summary.level.label).toBe("Ακραίο");
        expect(model.summary.hazardCount).toBe(4);
        expect(model.summary.commonEnd).toMatchObject({ day: "today", isMidnight: true });
        expect(formatUntil(model.summary.commonEnd!, translate)).toBe("έως τα μεσάνυχτα");
        expect(formatLastUpdated(model.lastUpdated, translate)).toBe(
            "ΕΜΥ - τελευταία ενημέρωση 05:50"
        );
    });

    it("keeps an escalation as separate rows per level", () => {
        const model = buildHomepageWarnings(STORM_DAY, new Date("2026-11-29T01:00:00Z"), "el");
        if (model.mode !== "summary") throw new Error(`unexpected mode ${model.mode}`);

        const allItems = [...model.items];
        const windRows = allItems.filter((item) => item.hazard.label === "Ισχυρός άνεμος");
        expect(windRows.map((item) => item.level.label)).toEqual(["Ακραίο", "Σοβαρό"]);
        expect(windRows[0].isActive).toBe(false);
        expect(windRows[1].isActive).toBe(true);
        expect(model.summary.commonEnd).toBeNull();
    });

    it("shows a different level per region as separate featured cards, East Sterea first", () => {
        const warnings = [
            makeWarning(
                1,
                "rain",
                2,
                "thessalia",
                "2026-11-05T00:00:00",
                "2026-11-05T10:00:00",
                "2026-11-04T21:50:00Z"
            ),
            makeWarning(
                2,
                "rain",
                1,
                "sterea",
                "2026-11-05T01:00:00",
                "2026-11-05T13:00:00",
                "2026-11-05T00:50:00Z"
            ),
        ];
        const model = buildHomepageWarnings(warnings, new Date("2026-11-05T06:00:00Z"), "el");
        if (model.mode !== "featured") throw new Error(`unexpected mode ${model.mode}`);

        expect(model.items.map((item) => `${item.regions.join()} ${item.level.label}`)).toEqual([
            "Ανατολική Στερεά Μέτριο",
            "Θεσσαλία Σοβαρό",
        ]);
    });

    it("lists per-region windows when the same level has different windows", () => {
        const warnings = [
            makeWarning(
                1,
                "rain",
                1,
                "thessalia",
                "2026-11-05T08:00:00",
                "2026-11-05T10:00:00",
                "2026-11-05T05:50:00Z"
            ),
            makeWarning(
                2,
                "rain",
                1,
                "sterea",
                "2026-11-05T09:00:00",
                "2026-11-05T13:00:00",
                "2026-11-05T05:50:00Z"
            ),
        ];
        const model = buildHomepageWarnings(warnings, new Date("2026-11-05T06:00:00Z"), "el");
        if (model.mode !== "featured") throw new Error(`unexpected mode ${model.mode}`);

        const [item] = model.items;
        expect(model.items).toHaveLength(1);
        expect(item.window).toBeNull();
        expect(
            item.regionWindows.map(
                (regionWindow) => `${regionWindow.region} ${formatWindow(regionWindow, translate)}`
            )
        ).toEqual(["Ανατολική Στερεά Σήμερα 11:00 – 15:00", "Θεσσαλία Σήμερα 10:00 – 12:00"]);
    });

    it("collapses identical re-issues into one card", () => {
        const warnings = [
            makeWarning(
                1244,
                "wind",
                2,
                "sterea",
                "2026-11-30T22:00:00",
                "2026-12-01T22:59:00",
                "2026-11-30T19:50:00Z"
            ),
            makeWarning(
                1248,
                "wind",
                2,
                "sterea",
                "2026-11-30T22:00:00",
                "2026-12-01T22:59:00",
                "2026-11-30T23:50:00Z"
            ),
        ];
        const model = buildHomepageWarnings(warnings, new Date("2026-12-01T10:00:00Z"), "el");
        if (model.mode !== "featured") throw new Error(`unexpected mode ${model.mode}`);

        expect(model.items).toHaveLength(1);
        expect(formatWindow(model.items[0].window!, translate)).toBe("έως αύριο 00:59");
    });

    it("formats an upcoming window that crosses midnight with the source minutes", () => {
        const model = buildHomepageWarnings([STORM_DAY[0]], new Date("2026-11-28T13:00:00Z"), "el");
        if (model.mode !== "featured") throw new Error(`unexpected mode ${model.mode}`);

        const { window } = model.items[0];
        expect(window!.isActive).toBe(false);
        expect(formatRange(window!.start, window!.end, translate)).toBe(
            "Αύριο 00:01 – τα μεσάνυχτα"
        );
    });
});

describe("extractExcerpt", () => {
    it("cuts the Greek description before the capitalised call to action", () => {
        expect(
            extractExcerpt(
                "Τοπικά θυελλώδεις άνεμοι έντασης 8 μποφόρ. ΕΝΗΜΕΡΩΘΕΙΤΕ για αντικείμενα."
            )
        ).toBe("Τοπικά θυελλώδεις άνεμοι έντασης 8 μποφόρ.");
    });

    it("cuts multi-word English calls to action", () => {
        expect(
            extractExcerpt("Locally gale force winds 8 beaufort. BE AWARE of debris being blown.")
        ).toBe("Locally gale force winds 8 beaufort.");
    });

    it("falls back to the full text when there is no call to action", () => {
        expect(extractExcerpt("Τοπικές καταιγίδες.")).toBe("Τοπικές καταιγίδες.");
    });
});
