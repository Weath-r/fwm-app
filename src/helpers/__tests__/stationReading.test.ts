import { localiseStation, toStationReading } from "../stationReading";
import type { WeatherDataResponse, WeatherStation } from "@/types";

const translations = (greek: string, english: string) => [
    { languages_code: "el", name: greek },
    { languages_code: "en", name: english },
];

const createStation = (overrides: Partial<WeatherStation> = {}): WeatherStation => ({
    id: 7,
    name: "Lamia default",
    prefecture_id: { label: "fthiotida", translations: translations("Φθιώτιδα", "Fthiotida") },
    station_type: { label: "Davis", value: "davis" },
    website_url: "https://example.com",
    elevation: 100,
    climatology_location_id: 1,
    translations: translations("Λαμία Κέντρο", "Lamia Center"),
    municipality_id: 1,
    header_bg: "header-image",
    cluster: 3,
    location: { type: "Point", coordinates: [22.4, 38.9] },
    ...overrides,
});

const createRecord = (overrides: Partial<WeatherDataResponse> = {}): WeatherDataResponse => ({
    date_created: "2026-12-26T10:00:00",
    temperature: 12.4,
    humidity: 60,
    barometer: 1015,
    percipitation: 1.26,
    rainrate: 0,
    windspd: 8,
    winddir: 270,
    weather_condition: "Cloudy",
    weather_condition_icon: "cloud-icon",
    weather_station_id: createStation(),
    ...overrides,
});

describe("toStationReading", () => {
    it("converts a raw record", () => {
        expect(toStationReading(createRecord({ temp_difference: -0.4 }), "el")).toEqual({
            stationId: 7,
            name: "Λαμία Κέντρο",
            urlSegment: "Lamia_Center",
            prefecture: { key: "fthiotida", name: "Φθιώτιδα" },
            headerImageId: "header-image",
            clusterId: 3,
            temperature: 12.4,
            temperatureChange: -0.4,
            humidity: 60,
            pressure: 1015,
            rainMm: 1.3,
            windSpeedKmh: 8,
            windBeaufort: 2,
            windDirection: 270,
            conditionText: "Cloudy",
            conditionIcon: "cloud-icon",
            recordedAt: "2026-12-26T10:00:00",
        });
    });

    it("uses the requested language but keeps the prefecture key and URL segment stable", () => {
        const reading = toStationReading(createRecord(), "en");

        expect(reading.name).toBe("Lamia Center");
        expect(reading.prefecture).toEqual({ key: "fthiotida", name: "Fthiotida" });
        expect(reading.urlSegment).toBe("Lamia_Center");
    });

    it.each([[[]], [undefined]])("falls back to default names when translations are %p", (none) => {
        const station = createStation({
            translations: none as any,
            prefecture_id: { label: "fthiotida", translations: none as any },
        });
        const reading = toStationReading(createRecord({ weather_station_id: station }), "el");

        expect(reading.name).toBe("Lamia default");
        expect(reading.prefecture.name).toBe("fthiotida");
        expect(reading.urlSegment).toBe("Lamia_default");
    });

    it.each([
        [3, 1],
        [8, 2],
        [19.6, 4],
    ])("reports %s km/h as %s Bft", (windspd, beaufort) => {
        expect(toStationReading(createRecord({ windspd }), "en").windBeaufort).toBe(beaufort);
    });

    it("keeps missing rain and temperature change distinct from zero", () => {
        const reading = toStationReading(createRecord({ percipitation: null as any }), "en");

        expect(reading.rainMm).toBeNull();
        expect(reading.temperatureChange).toBeUndefined();
        expect(toStationReading(createRecord({ percipitation: 0 }), "en").rainMm).toBe(0);
    });

    it("keeps a missing wind speed distinct from calm", () => {
        expect(toStationReading(createRecord({ windspd: null }), "en")).toMatchObject({
            windSpeedKmh: null,
            windBeaufort: null,
        });
    });

    it("does not mutate the raw record", () => {
        const record = createRecord();
        toStationReading(record, "el");

        expect(record).toEqual(createRecord());
    });
});

describe("localiseStation", () => {
    it("returns a translated copy and leaves the original untouched", () => {
        const station = createStation();
        const localised = localiseStation(station, "el");

        expect(localised.name).toBe("Λαμία Κέντρο");
        expect(localised.prefecture_id.label).toBe("Φθιώτιδα");
        expect(localised.translations).toEqual(station.translations);
        expect(station).toEqual(createStation());
    });
});
