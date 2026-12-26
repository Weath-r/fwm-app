import { groupActiveWarningsByRegion, localiseWarning } from "../activeWarnings";
import type { WeatherWarnings } from "@/types";

const NOW = new Date("2026-12-26T12:00:00Z");

const translations = (greek: string, english: string) => [
    { languages_code: "el", name: greek },
    { languages_code: "en", name: english },
];

const LEVELS = {
    moderate: {
        id: 1,
        label: "moderate",
        color: "#FFDB00",
        translations: translations("Μέτριο", "Moderate"),
    },
    severe: {
        id: 2,
        label: "severe",
        color: "#FF8F00",
        translations: translations("Σοβαρό", "Severe"),
    },
};

const REGIONS = {
    sterea: {
        label: "sterea default",
        value: "sterea",
        geojson: "sterea-asset",
        order: 1,
        translations: translations("Ανατολική Στερεά", "East Sterea"),
    },
    thessalia: {
        label: "thessalia default",
        value: "thessalia",
        geojson: "thessalia-asset",
        order: 2,
        translations: translations("Θεσσαλία", "Thessaly"),
    },
};

const createWarning = (
    id: number,
    level: keyof typeof LEVELS,
    region: keyof typeof REGIONS = "sterea",
    start = "2026-12-26T00:00:00",
    end = "2026-12-26T22:00:00"
) =>
    ({
        id,
        meteoalarm_warning_id: `meteoalarm-${id}`,
        start_date: start,
        end_date: end,
        level_id: LEVELS[level],
        hazard_id: {
            id: 1,
            label: "rain",
            asset: "rain-asset",
            translations: translations("Βροχή", "Rain"),
        },
        warning_location_id: REGIONS[region],
    }) as unknown as WeatherWarnings;

describe("localiseWarning", () => {
    it.each([
        ["el", "Βροχή", "Σοβαρό", "Ανατολική Στερεά"],
        ["en", "Rain", "Severe", "East Sterea"],
        ["fr", "rain", "severe", "sterea default"],
    ])("names the hazard, level and region in %s", (lng, hazard, level, region) => {
        const warning = createWarning(1, "severe");
        const localised = localiseWarning(warning, lng);

        expect(localised.hazard_id).toMatchObject({ label: hazard, asset: "rain-asset" });
        expect(localised.level_id).toMatchObject({ id: 2, label: level, color: "#FF8F00" });
        expect(localised.warning_location_id).toMatchObject({ label: region, value: "sterea" });
        expect(warning).toEqual(createWarning(1, "severe"));
    });
});

describe("groupActiveWarningsByRegion", () => {
    it("gives a region its highest level when a milder warning comes first", () => {
        const [region] = groupActiveWarningsByRegion(
            [
                createWarning(1, "moderate"),
                createWarning(2, "severe"),
                createWarning(3, "moderate"),
            ],
            "en",
            NOW
        );

        expect(region.warningLevel).toMatchObject({ id: 2, label: "Severe", color: "#FF8F00" });
        expect(region.warnings.map((warning) => warning.id)).toEqual([2, 1, 3]);
    });

    it("groups each region separately in display order", () => {
        const regions = groupActiveWarningsByRegion(
            [createWarning(1, "severe", "thessalia"), createWarning(2, "moderate", "sterea")],
            "el",
            NOW
        );

        expect(regions).toMatchObject([
            {
                assetName: "sterea",
                location: "Ανατολική Στερεά",
                geojson: "sterea-asset",
                order: 1,
                warningLevel: { id: 1 },
            },
            { assetName: "thessalia", location: "Θεσσαλία", warningLevel: { id: 2 } },
        ]);
    });

    it("leaves out upcoming and expired warnings", () => {
        const regions = groupActiveWarningsByRegion(
            [
                createWarning(1, "moderate"),
                createWarning(2, "severe", "sterea", "2026-12-26T12:00:01"),
                createWarning(3, "severe", "sterea", "2026-12-25T00:00:00", "2026-12-26T12:00:00"),
                createWarning(
                    4,
                    "severe",
                    "thessalia",
                    "2026-12-27T00:00:00",
                    "2026-12-27T10:00:00"
                ),
            ],
            "en",
            NOW
        );

        expect(regions).toHaveLength(1);
        expect(regions[0].warnings.map((warning) => warning.id)).toEqual([1]);
        expect(regions[0].warningLevel.id).toBe(1);
    });

    it("includes a warning from the moment it starts", () => {
        const warning = createWarning(1, "severe", "sterea", "2026-12-26T12:00:00");

        expect(groupActiveWarningsByRegion([warning], "en", NOW)).toHaveLength(1);
    });

    it("returns no regions without warnings", () => {
        expect(groupActiveWarningsByRegion([], "en", NOW)).toEqual([]);
    });
});
