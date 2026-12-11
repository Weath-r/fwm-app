import {
    isCanonicalStationUrlSegment,
    stationNameFromUrlSegment,
    stationUrlSegment,
} from "../stationUrlSegment";

const station = {
    name: "Amfikleia (Rain station)",
    translations: [
        { languages_code: "el", name: "Αμφίκλεια (Σιδηρ. Σταθμός)" },
        { languages_code: "en", name: "Amfiklia (Train station)" },
    ],
};

describe("stationUrlSegment", () => {
    it("builds the segment from the English translation, replacing spaces with underscores", () => {
        expect(stationUrlSegment(station)).toBe("Amfiklia_(Train_station)");
    });

    it("ignores the display language the station name was translated to", () => {
        expect(stationUrlSegment({ ...station, name: "Αμφίκλεια (Σιδηρ. Σταθμός)" })).toBe(
            "Amfiklia_(Train_station)"
        );
    });

    it("falls back to the station name when there is no English translation", () => {
        expect(stationUrlSegment({ name: "Kato Vathistalos", translations: [] })).toBe(
            "Kato_Vathistalos"
        );
        expect(stationUrlSegment({ name: "Kato Vathistalos" })).toBe("Kato_Vathistalos");
    });

    it("replaces every space, including repeated ones", () => {
        expect(stationUrlSegment({ name: "Agios  Konstantinos" })).toBe("Agios__Konstantinos");
    });
});

describe("isCanonicalStationUrlSegment", () => {
    it.each([
        ["Amfiklia_(Train_station)", true],
        ["Amfiklia_%28Train_station%29", true],
        ["Amfikleia_(Rain_station)", false],
        ["%CE%91%CE%BC%CF%86%CE%AF%CE%BA%CE%BB%CE%B5%CE%B9%CE%B1", false],
        ["%E0%A4%A", false],
    ])("treats %s as canonical: %s", (segment, expected) => {
        expect(isCanonicalStationUrlSegment(segment, station)).toBe(expected);
    });
});

describe("stationNameFromUrlSegment", () => {
    it.each([
        ["Lamia_(Afanos)", "Lamia (Afanos)"],
        ["%CE%92%CF%8C%CE%BB%CE%BF%CF%82", "Βόλος"],
        ["Agios_Konstantinos", "Agios Konstantinos"],
    ])("turns %s back into %s", (segment, expected) => {
        expect(stationNameFromUrlSegment(segment)).toBe(expected);
    });

    it("keeps a malformed segment readable instead of throwing", () => {
        expect(stationNameFromUrlSegment("Volos_%E0%A4%A")).toBe("Volos %E0%A4%A");
    });

    it("reverses stationUrlSegment", () => {
        expect(stationNameFromUrlSegment(stationUrlSegment(station))).toBe(
            "Amfiklia (Train station)"
        );
    });
});
