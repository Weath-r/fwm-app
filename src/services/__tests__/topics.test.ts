import { fetchGfsForecast, fetchStationForecast } from "../forecasts";
import {
    fetchEnvironment,
    fetchMonthlyHistory,
    fetchStationFrost,
    fetchStations,
} from "../stations";
import { fetchUnexpiredWarnings, fetchWarningsPage } from "../warnings";

const translations = [{ languages_code: "el", name: "Όνομα" }];

const respondInOrder = (...bodies: unknown[]) => {
    const fetchMock = jest.fn();
    bodies.forEach((body) =>
        fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => body })
    );
    global.fetch = fetchMock;
};
const requested = (call = 0) =>
    new URL((global.fetch as jest.Mock).mock.calls[call][0], "http://test");
const filter = () => JSON.parse(requested().searchParams.get("filter")!);

const createWarning = (id: number) => ({
    id,
    date_created: "2026-12-26T07:50:03.994Z",
    meteoalarm_warning_id: `alarm-${id}`,
    start_date: "2026-12-26T00:00:00",
    end_date: "2026-12-26T21:59:00",
    description_en: null,
    description_el: "Βροχές",
    warning_location_id: {
        label: "Sterea",
        value: "sterea",
        geojson: null,
        order: 1,
        translations,
    },
    level_id: { id: 2, label: "Severe", color: "#FF8F00", translations },
    hazard_id: { id: 1, label: "Rain", asset: "rain-asset", translations },
});

describe("stations", () => {
    const station = {
        id: 1,
        name: "Lamia",
        location: { type: "Point", coordinates: [22.4, 38.9] },
        elevation: 50,
        translations,
        accuweather_location: {
            current_weather_description: "Cloudy",
            weather_condition_icon: { asset: "cloud-asset" },
        },
    };

    it("keeps the other stations when one is broken, and accepts an incomplete one", async () => {
        const consoleError = jest.spyOn(console, "error").mockImplementation(() => undefined);
        respondInOrder({
            data: [
                station,
                { ...station, id: 2, location: null, elevation: null, accuweather_location: null },
                { ...station, id: 3, name: null },
            ],
        });

        expect((await fetchStations()).map(({ id }) => id)).toEqual([1, 2]);
        expect(requested().searchParams.get("fields")).toContain(
            "accuweather_location.weather_condition_icon.asset"
        );
        expect(consoleError).toHaveBeenCalledTimes(1);
        consoleError.mockRestore();
    });

    it("asks for the station's nights with frost, from the given night", async () => {
        const record = {
            night_date: "2026-12-27",
            frost_level: 1,
            air_frost_level: 0,
            frost_from: "2026-12-28T03:00:00.000Z",
            frost_to: "2026-12-28T06:00:00.000Z",
        };
        respondInOrder({ data: [record] });

        expect(await fetchStationFrost(60, "2026-12-27")).toEqual([record]);
        expect(filter()).toEqual({
            station_id: { _eq: 60 },
            night_date: { _gte: "2026-12-27" },
            frost_level: { _gt: 0 },
        });
    });

    it("asks for the hourly environment as one JSON column", async () => {
        const hourly = { time: ["2026-12-26T12:00"], uv_index: [null], european_aqi: [25] };
        respondInOrder({ data: [{ hourly }] });

        expect(await fetchEnvironment(3)).toEqual([{ hourly }]);
        expect(requested().searchParams.get("fields")).toBe("hourly");
    });

    it("asks for the monthly history, newest first", async () => {
        respondInOrder({ data: [] });
        await fetchMonthlyHistory(14);

        expect(requested().searchParams.get("sort")).toBe("-year,-month");
        expect(filter()).toEqual({ weather_station_id: { _eq: 14 } });
    });
});

describe("warnings", () => {
    it("asks for the warnings that have not expired", async () => {
        respondInOrder({ data: [createWarning(1)] });

        expect(await fetchUnexpiredWarnings()).toHaveLength(1);
        expect(filter()).toEqual({ end_date: { _gt: "$NOW" } });
    });

    it("returns one page and the number of pages", async () => {
        respondInOrder(
            { data: [createWarning(1), createWarning(2)] },
            { data: [{ countDistinct: { id: "101" } }] }
        );

        expect(await fetchWarningsPage(2)).toMatchObject({
            warnings: [{ id: 1 }, { id: 2 }],
            totalPages: 3,
        });
        expect(requested().searchParams.get("page")).toBe("2");
        expect(requested().searchParams.get("limit")).toBe("50");
    });
});

describe("forecasts", () => {
    const hourly = {
        time: ["2026-12-26T00:00"],
        temperature_2m: [8],
        forecastIcon: ["icon"],
        wind_speed_10m: [5],
        wind_direction_10m: [270],
        rain: [0],
        showers: [0],
        snowfall: [0],
    };
    const daily = { time: ["2026-12-26"], temperature_2m_max: [9], temperature_2m_min: [7] };

    it("returns only the forecast parts the app uses, or null", async () => {
        respondInOrder(
            { data: [{ full_forecast: { hourly: { ...hourly, cloud_cover: [90] }, daily } }] },
            { data: [] }
        );

        expect(await fetchStationForecast(14)).toEqual({ hourly, daily });
        expect(requested().searchParams.get("fields")).toBe("full_forecast");
        expect(await fetchStationForecast(14)).toBeNull();
    });

    it("downloads the newest GFS file and keeps every header field for the wind layer", async () => {
        const grid = {
            header: { lo1: 18, la1: 38, la2: 45, dx: 0.25, dy: 0.25, nx: 45, ny: 29, scanMode: 64 },
            data: [280.1],
        };
        respondInOrder({ data: [{ id: "file-id" }] }, { "2026122606_000": [grid] });

        expect(await fetchGfsForecast()).toEqual({ "2026122606_000": [grid] });
        expect(requested(0).pathname).toMatch(/files$/);
        expect(requested(0).searchParams.get("limit")).toBe("1");
        expect(requested(1).pathname).toContain("assets/file-id");
    });

    it("returns an empty forecast without a file, and rejects a file in another format", async () => {
        respondInOrder({ data: [] }, { data: [{ id: "file-id" }] }, { "2026122606_000": "broken" });

        expect(await fetchGfsForecast()).toEqual({});
        await expect(fetchGfsForecast()).rejects.toThrow();
    });
});
