import { buildFrostNights, getCurrentNight } from "../stationFrost";

const tonight = {
    night_date: "2026-12-27",
    frost_level: 2,
    air_frost_level: 2,
    frost_from: "2026-12-27T21:00:00.000Z",
    frost_to: "2026-12-28T07:00:00.000Z",
};
const tomorrow = {
    night_date: "2026-12-28",
    frost_level: 1,
    air_frost_level: 0,
    frost_from: "2026-12-29T06:00:00.000Z",
    frost_to: "2026-12-29T06:00:00.000Z",
};
const build = (now: string) => buildFrostNights([tonight, tomorrow], new Date(now), "el");

describe("getCurrentNight", () => {
    it.each([
        ["2026-12-27T15:00:00Z", "2026-12-27"],
        ["2026-12-27T23:00:00Z", "2026-12-27"],
        ["2026-12-28T07:59:00Z", "2026-12-27"],
        ["2026-12-28T08:00:00Z", "2026-12-28"],
        ["2026-07-01T07:00:00Z", "2026-07-01"],
    ])("at %s is %s", (now, night) => {
        expect(getCurrentNight(new Date(now))).toBe(night);
    });
});

describe("buildFrostNights", () => {
    it("shows Greek hours and names the next night by weekday", () => {
        expect(build("2026-12-27T15:00:00Z")).toEqual([
            { kind: "frost", when: "tonight", weekday: "Κυριακή", from: "23:00", to: "10:00" },
            { kind: "ground", when: "later", weekday: "Δευτέρα", from: "08:00", to: "09:00" },
        ]);
    });

    it("marks frost that has started, also after midnight", () => {
        expect(build("2026-12-28T00:00:00Z").map(({ when }) => when)).toEqual(["ongoing", "later"]);
    });

    it("drops a finished night, and the next one becomes tonight", () => {
        expect(build("2026-12-28T08:00:00Z")).toMatchObject([{ kind: "ground", when: "tonight" }]);
    });

    it.each([
        [1, "possible"],
        [2, "frost"],
        [3, "strong"],
        [4, "veryStrong"],
    ])("names level %i %s", (level, kind) => {
        const record = { ...tonight, frost_level: level, air_frost_level: level };
        expect(buildFrostNights([record], new Date("2026-12-27T15:00:00Z"), "el")[0].kind).toBe(
            kind
        );
    });
});
