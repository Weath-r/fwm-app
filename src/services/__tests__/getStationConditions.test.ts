const mockRequests = {
    fetchStationForecast: jest.fn(),
    fetchStationFrost: jest.fn(),
    fetchEnvironment: jest.fn(),
};

jest.mock("@/services/forecasts", () => ({
    fetchStationForecast: (stationId: number) => mockRequests.fetchStationForecast(stationId),
}));
jest.mock("@/services/stations", () => ({
    fetchStationFrost: (stationId: number, fromNight: string) =>
        mockRequests.fetchStationFrost(stationId, fromNight),
    fetchEnvironment: (clusterId: number) => mockRequests.fetchEnvironment(clusterId),
}));

const mockFetchLatestReadingByStation = jest.fn();

jest.mock("@/services/readings", () => ({
    fetchLatestReadingByStation: (stationId: number) => mockFetchLatestReadingByStation(stationId),
}));

const NOW = new Date("2026-12-26T12:00:00Z");
const forecast = { hourly: { time: ["2026-12-26T00:00"] } };

const frostRecord = {
    night_date: "2026-12-26",
    frost_level: 2,
    air_frost_level: 2,
    frost_from: "2026-12-26T16:00:00.000Z",
    frost_to: "2026-12-27T07:00:00.000Z",
};

const createRecord = (dateCreated = "2026-12-26T11:50:00.000Z") => ({
    date_created: dateCreated,
    temperature: 5.8,
    humidity: 93,
    barometer: 1020.1,
    percipitation: 3,
    rainrate: 0,
    windspd: 8,
    winddir: 270,
    weather_condition: "Cloudy",
    weather_condition_icon: "cloud-icon",
    weather_station_id: {
        id: 14,
        name: "Agia Marina default",
        translations: [{ languages_code: "el", name: "Αγία Μαρίνα" }],
        prefecture_id: {
            label: "fthiotida",
            translations: [{ languages_code: "el", name: "Φθιώτιδα" }],
        },
        cluster: 3,
    },
});

const load = async (includeForecast = true) => {
    const { getStationConditions } = await import("../getStationConditions");
    return getStationConditions("el", 14, includeForecast);
};

describe("getStationConditions", () => {
    let consoleError: jest.SpyInstance;

    beforeEach(() => {
        jest.resetModules();
        jest.clearAllMocks();
        jest.useFakeTimers({ now: NOW });
        consoleError = jest.spyOn(console, "error").mockImplementation(() => undefined);
        mockFetchLatestReadingByStation.mockResolvedValue(createRecord());
        mockRequests.fetchStationForecast.mockResolvedValue(forecast);
        mockRequests.fetchStationFrost.mockResolvedValue([frostRecord]);
        mockRequests.fetchEnvironment.mockResolvedValue([
            {
                hourly: { time: ["2026-12-26T12:00:00Z"], uv_index: [1.2], european_aqi: [25] },
            },
        ]);
    });

    afterEach(() => {
        jest.useRealTimers();
        consoleError.mockRestore();
    });

    it("combines the reading, station, forecast, frost and environment", async () => {
        const conditions = await load();

        expect(conditions).toMatchObject({
            reading: { name: "Αγία Μαρίνα", temperature: 5.8, windBeaufort: 2, pressure: 1020.1 },
            station: { id: 14, name: "Αγία Μαρίνα", prefecture_id: { label: "Φθιώτιδα" } },
            forecast,
            frostNights: [{ kind: "frost", when: "tonight", from: "18:00", to: "10:00" }],
            environment: { uvIndex: 2, airQualityIndex: 25 },
        });
        expect(mockRequests.fetchStationFrost).toHaveBeenCalledWith(14, "2026-12-26");
        expect(mockRequests.fetchEnvironment).toHaveBeenCalledWith(3);
    });

    it("skips the forecast when it is not wanted", async () => {
        const conditions = await load(false);

        expect(conditions?.forecast).toBeNull();
        expect(mockRequests.fetchStationForecast).not.toHaveBeenCalled();
    });

    it("reports no forecast or frost when there are no records", async () => {
        mockRequests.fetchStationForecast.mockResolvedValue(null);
        mockRequests.fetchStationFrost.mockResolvedValue([]);

        expect(await load()).toMatchObject({ forecast: null, frostNights: [] });
    });

    it.each([
        ["no reading", null],
        ["a reading older than 24 hours", createRecord("2026-12-25T11:59:59.000Z")],
    ])("is unavailable with %s", async (_case, record) => {
        mockFetchLatestReadingByStation.mockResolvedValue(record);

        expect(await load()).toBeNull();
        expect(mockRequests.fetchStationFrost).not.toHaveBeenCalled();
        expect(mockRequests.fetchEnvironment).not.toHaveBeenCalled();
    });

    it("is available with a reading exactly 24 hours old", async () => {
        mockFetchLatestReadingByStation.mockResolvedValue(createRecord("2026-12-25T12:00:00.000Z"));

        expect(await load()).not.toBeNull();
    });

    it.each([
        ["fetchStationForecast", { forecast: null }],
        ["fetchStationFrost", { frostNights: [] }],
        ["fetchEnvironment", { environment: { uvIndex: null, airQualityIndex: null } }],
    ] as const)("keeps the reading and logs when %s fails", async (method, expected) => {
        mockRequests[method].mockRejectedValue(new Error("offline"));

        expect(await load()).toMatchObject({ reading: { temperature: 5.8 }, ...expected });
        expect(consoleError).toHaveBeenCalledTimes(1);
    });

    it("throws when the reading request fails", async () => {
        mockFetchLatestReadingByStation.mockRejectedValue(new Error("offline"));

        await expect(load()).rejects.toThrow("offline");
    });
});

describe("getStationReading", () => {
    beforeEach(() => {
        jest.resetModules();
        jest.clearAllMocks();
        jest.useFakeTimers({ now: NOW });
    });

    afterEach(() => jest.useRealTimers());

    it("loads only the reading", async () => {
        mockFetchLatestReadingByStation.mockResolvedValue(createRecord());
        const { getStationReading } = await import("../getStationConditions");

        expect(await getStationReading("el", 14)).toMatchObject({ name: "Αγία Μαρίνα" });
        expect(mockRequests.fetchStationForecast).not.toHaveBeenCalled();
        expect(mockRequests.fetchStationFrost).not.toHaveBeenCalled();
        expect(mockRequests.fetchEnvironment).not.toHaveBeenCalled();
    });

    it("is unavailable when the station is offline", async () => {
        mockFetchLatestReadingByStation.mockResolvedValue(createRecord("2026-11-30T14:30:23.869Z"));
        const { getStationReading } = await import("../getStationConditions");

        expect(await getStationReading("el", 14)).toBeNull();
    });
});
