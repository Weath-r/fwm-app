const respond = (data: unknown[]) => {
    global.fetch = jest
        .fn()
        .mockResolvedValue({ ok: true, status: 200, json: async () => ({ data }) });
};
const requested = () => {
    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    const { pathname, searchParams } = new URL(url, "http://test");
    return {
        collection: pathname.split("/").pop(),
        filter: JSON.parse(searchParams.get("filter") ?? "null"),
        limit: searchParams.get("limit"),
        next: init.next,
    };
};
const published = { status: { _eq: "published" } };

type Getter = {
    name: string;
    load: () => Promise<unknown>;
    collection: string;
    filter: unknown;
    next: { revalidate: number; tags?: string[] };
};

const getters: Getter[] = [
    {
        name: "getWeatherStations",
        load: async () => (await import("../getWeatherStations")).getWeatherStations(),
        collection: "weather_stations",
        filter: published,
        next: { revalidate: 86_400, tags: ["weather-stations"] },
    },
    {
        name: "getClimatologyData",
        load: async () => (await import("../getClimatologyData")).getClimatologyData(42),
        collection: "historical_climatological_data",
        filter: { climatology_location_id: { _eq: 42 } },
        next: { revalidate: 604_800, tags: ["climatology-data", "climatology-data-42"] },
    },
    {
        name: "getWeatherHazards",
        load: async () => (await import("../getWeatherHazards")).getWeatherHazards(),
        collection: "hazard_types",
        filter: null,
        next: { revalidate: 604_800, tags: ["weather-hazards"] },
    },
    {
        name: "getWarningLevels",
        load: async () => (await import("../getWarningLevels")).getWarningLevels(),
        collection: "warning_levels",
        filter: null,
        next: { revalidate: 604_800, tags: ["warning-levels"] },
    },
    {
        name: "getFthiotidaForecasts",
        load: async () => (await import("../getFthiotidaForecasts")).getFthiotidaForecasts(),
        collection: "fthiotida_forecasts",
        filter: null,
        next: { revalidate: 600, tags: ["fthiotida-forecasts"] },
    },
    {
        name: "getStationDailyForecasts",
        load: async () =>
            (await import("../getIconEuForecasts")).getStationDailyForecasts([14, 52]),
        collection: "weather_forecasts",
        filter: { station_id: { _in: [14, 52] } },
        next: { revalidate: 3_600 },
    },
    {
        name: "getBlogPosts",
        load: async () => (await import("../getBlogData")).getBlogPosts(),
        collection: "blog",
        filter: published,
        next: { revalidate: 3_600, tags: ["blog-posts"] },
    },
    {
        name: "getBlogCategories",
        load: async () => (await import("../getBlogData")).getBlogCategories(),
        collection: "blog_categories",
        filter: published,
        next: { revalidate: 86_400, tags: ["blog-categories"] },
    },
];

describe("cached getters", () => {
    // Fresh modules per test, so React `cache()` cannot answer from an earlier one.
    beforeEach(() => jest.resetModules());

    it.each(getters)("$name asks for the right rows and caches them", async (getter) => {
        respond([]);
        const { load, collection, filter, next } = getter;

        expect(await load()).toEqual([]);
        expect(requested()).toMatchObject({ collection, filter });
        expect(requested().next).toEqual(next);
    });

    it("getBlogPostById asks for one published post and returns null when there is none", async () => {
        respond([]);
        const { getBlogPostById } = await import("../getBlogData");

        expect(await getBlogPostById(5)).toBeNull();
        expect(requested()).toMatchObject({
            collection: "blog",
            filter: { ...published, id: { _eq: 5 } },
            limit: "1",
            next: { revalidate: 3_600, tags: ["blog-posts"] },
        });
    });

    it("getFthiotidaForecasts returns the parsed days", async () => {
        respond([
            {
                id: 7,
                forecast: { dates: { forecast_date: "26/11/2026" }, data: { Lamia: { tmax: 16 } } },
            },
        ]);
        const { getFthiotidaForecasts } = await import("../getFthiotidaForecasts");

        expect(await getFthiotidaForecasts()).toEqual([
            { id: 7, forecastDate: "2026-11-26", entries: { Lamia: { tmax: 16 } } },
        ]);
    });
});
