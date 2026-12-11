const mockFetchStationsForUrlSegments = jest.fn();

jest.mock("@/services/DataService", () => ({
    DataService: jest.fn().mockImplementation(() => ({
        fetchWeatherStations: mockFetchStationsForUrlSegments,
    })),
}));

const stations = [
    {
        id: 46,
        name: "Amfikleia (Rain station)",
        translations: [
            { languages_code: "el", name: "Αμφίκλεια (Σιδηρ. Σταθμός)" },
            { languages_code: "en", name: "Amfiklia (Train station)" },
        ],
    },
    { id: 71, name: "Volos", translations: [] },
];

describe("getStationUrlSegments", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.resetModules();
        jest.spyOn(console, "error").mockImplementation(() => undefined);
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it("maps every station id to its canonical URL segment", async () => {
        mockFetchStationsForUrlSegments.mockResolvedValue(stations);
        const { getStationUrlSegments } = await import("../getStationUrlSegments");

        await expect(getStationUrlSegments()).resolves.toEqual(
            new Map([
                [46, "Amfiklia_(Train_station)"],
                [71, "Volos"],
            ])
        );
    });

    it("reuses the loaded names until they expire", async () => {
        jest.useFakeTimers();
        mockFetchStationsForUrlSegments.mockResolvedValue(stations);
        const { getStationUrlSegments } = await import("../getStationUrlSegments");

        await getStationUrlSegments();
        await getStationUrlSegments();
        expect(mockFetchStationsForUrlSegments).toHaveBeenCalledTimes(1);

        jest.advanceTimersByTime(10 * 60 * 1000 + 1);
        await getStationUrlSegments();
        expect(mockFetchStationsForUrlSegments).toHaveBeenCalledTimes(2);
    });

    it("returns null when the stations cannot be loaded and nothing is cached", async () => {
        mockFetchStationsForUrlSegments.mockRejectedValue(new Error("Directus down"));
        const { getStationUrlSegments } = await import("../getStationUrlSegments");

        await expect(getStationUrlSegments()).resolves.toBeNull();
    });

    it("keeps serving the last loaded names when a refresh fails", async () => {
        jest.useFakeTimers();
        mockFetchStationsForUrlSegments.mockResolvedValueOnce(stations);
        const { getStationUrlSegments } = await import("../getStationUrlSegments");
        const loaded = await getStationUrlSegments();

        mockFetchStationsForUrlSegments.mockRejectedValueOnce(new Error("Directus down"));
        jest.advanceTimersByTime(10 * 60 * 1000 + 1);

        await expect(getStationUrlSegments()).resolves.toEqual(loaded);
    });
});
