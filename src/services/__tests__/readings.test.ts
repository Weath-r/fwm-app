import { fetchLatestReadingByStation, fetchLatestReadings, fetchMonthReadings } from "../readings";

const createRow = (stationId: number, name: string, overrides = {}) => ({
    date_created: "2026-12-26T15:00:00.000Z",
    temperature: 9.4,
    humidity: 82,
    barometer: 1020.3,
    percipitation: 0.2,
    rainrate: 0,
    windspd: 8,
    winddir: 270,
    weather_condition: "Cloudy",
    weather_condition_icon: "cloud-icon",
    weather_station_id: {
        id: stationId,
        name,
        website_url: "https://example.com",
        header_bg: "header-image",
        cluster: 3,
        location: { type: "Point", coordinates: [22.4, 38.9] },
        translations: [{ languages_code: "el", name }],
        prefecture_id: { label: "fthiotida", translations: [] },
        elevation: 50,
        climatology_location_id: 1,
        municipality_id: 21,
        station_type: { label: "Davis", value: "davis" },
    },
    ...overrides,
});

const respond = (data: unknown[]) => {
    global.fetch = jest
        .fn()
        .mockResolvedValue({ ok: true, status: 200, json: async () => ({ data }) });
};
const query = () =>
    new URL((global.fetch as jest.Mock).mock.calls[0][0], "http://test").searchParams;

describe("fetchLatestReadings", () => {
    it("asks for every row of the last hour, newest first", async () => {
        respond([]);
        await fetchLatestReadings();

        expect(query().get("limit")).toBe("-1");
        expect(query().get("sort")).toBe("-date_created");
        expect(JSON.parse(query().get("filter")!)).toMatchObject({
            date_created: { _between: ["$NOW(-1 hour)", "$NOW"] },
            weather_station_id: { status: { _eq: "published" } },
        });
    });

    it("keeps the newest reading per station, with the change since the oldest, by name", async () => {
        respond([
            createRow(2, "Stylida", { temperature: 8 }),
            createRow(1, "Lamia", { temperature: 9.4 }),
            createRow(1, "Lamia", { temperature: 9.9 }),
            createRow(1, "Lamia", { temperature: 10.7 }),
        ]);
        const readings = await fetchLatestReadings();

        expect(readings.map((reading) => reading.weather_station_id.name)).toEqual([
            "Lamia",
            "Stylida",
        ]);
        expect(readings[0]).toMatchObject({ temperature: 9.4, temp_difference: -1.3 });
        expect(readings[1].temp_difference).toBeUndefined();
    });

    it("treats zero pressure and humidity as missing but keeps other zeros", async () => {
        respond([
            createRow(1, "Lamia", { barometer: 0, humidity: 0, windspd: 0, percipitation: 0 }),
        ]);

        expect((await fetchLatestReadings())[0]).toMatchObject({
            barometer: null,
            humidity: null,
            windspd: 0,
            percipitation: 0,
        });
    });

    it("accepts a new station that is not fully set up yet", async () => {
        const row = createRow(1, "Lamia");
        Object.assign(row.weather_station_id, {
            cluster: null,
            header_bg: null,
            website_url: null,
            location: null,
            translations: [],
        });
        respond([row]);

        expect(await fetchLatestReadings()).toHaveLength(1);
    });
});

describe("fetchLatestReadingByStation", () => {
    it("asks for the last reading with a possible temperature", async () => {
        respond([createRow(14, "Agia Marina")]);
        const reading = await fetchLatestReadingByStation(14);

        expect(reading?.weather_station_id).toMatchObject({ id: 14, elevation: 50 });
        expect(query().get("limit")).toBe("1");
        expect(JSON.parse(query().get("filter")!)).toEqual({
            weather_station_id: { id: { _eq: 14 } },
            temperature: { _between: [-35, 50] },
        });
    });

    it("returns null when the station has no reading", async () => {
        respond([]);

        expect(await fetchLatestReadingByStation(14)).toBeNull();
    });
});

describe("fetchMonthReadings", () => {
    it("asks for all of the last month's measurements without the station", async () => {
        respond([createRow(14, "Agia Marina")]);
        await fetchMonthReadings(14);

        expect(query().get("limit")).toBe("-1");
        expect(query().get("fields")).not.toContain("weather_station_id");
    });
});
