import type { StationDailyForecast } from "@/schemas/FthiotidaForecasts";
import { buildIconEuDay, ICON_EU_STATION_IDS } from "../iconEuForecast";

const SUNNY_ASSET = "0f4421da-795d-42d4-922c-397c6e7826c7";

type DayValues = {
    high?: number | null;
    low?: number | null;
    icon?: string | null;
    wind?: number | null;
    direction?: number | null;
    precipitation?: number | null;
};

const forecast = (
    stationId: number,
    dates: string[],
    values: DayValues = {}
): StationDailyForecast => ({
    station_id: stationId,
    full_forecast: {
        daily: {
            time: dates,
            temperature_2m_max: dates.map(() => values.high ?? 14.6),
            temperature_2m_min: dates.map(() => values.low ?? 1.4),
            forecastIcon: dates.map(() => (values.icon === undefined ? SUNNY_ASSET : values.icon)),
            wind_speed_10m_max: dates.map(() => (values.wind === undefined ? 14 : values.wind)),
            wind_direction_10m_dominant: dates.map(() => values.direction ?? 328.4),
            precipitation_probability_max: dates.map(() =>
                values.precipitation === undefined ? 23 : values.precipitation
            ),
        },
    },
});

const TODAY = "2026-12-09";

const allStations = (values?: DayValues) =>
    ICON_EU_STATION_IDS.map((stationId) => forecast(stationId, [TODAY], values));

describe("buildIconEuDay", () => {
    it("turns station forecasts into area and wind entries", () => {
        const day = buildIconEuDay({
            forecasts: allStations(),
            forecastDate: TODAY,
        });

        expect(day?.forecastDate).toBe(TODAY);
        expect(day?.entries.Lamia).toEqual({
            location: [22.434891, 38.903708],
            tmax: 15,
            tmin: 1,
            weatherConditions: { value: "sunny", icon: SUNNY_ASSET },
            precipProbability: 23,
        });
        expect(day?.entries.Oreoi).toEqual({
            location: [22.979064, 38.924603],
            wmax: 3,
            windDirection: 328,
        });
    });

    it("falls back to the backup station when the first has no forecast for the day", () => {
        const forecasts = [
            forecast(1, ["2026-12-08"], { high: 30 }),
            forecast(78, [TODAY], { high: 9 }),
        ];

        const day = buildIconEuDay({ forecasts, forecastDate: TODAY });

        expect(day?.entries.Lamia.tmax).toBe(9);
    });

    it("keeps an area without any station forecast on the map with no values", () => {
        const day = buildIconEuDay({
            forecasts: [forecast(3, [TODAY])],
            forecastDate: TODAY,
        });

        expect(day?.entries.North.tmax).toBe(15);
        expect(day?.entries.Lamia).toEqual({ location: [22.434891, 38.903708] });
        expect(day?.entries.Maliakos).toBeUndefined();
    });

    it("maps the icon asset to the condition the diorama draws", () => {
        const day = buildIconEuDay({
            forecasts: allStations({ icon: "a4af7659-8beb-4dae-8360-e4fba564b6d4" }),
            forecastDate: TODAY,
        });

        expect(day?.entries.Lamia.weatherConditions?.value).toBe("partly_sunny");
    });

    it("leaves out values ICON-EU does not provide", () => {
        const day = buildIconEuDay({
            forecasts: allStations({ icon: "wrong_icon", precipitation: null }),
            forecastDate: TODAY,
        });

        expect(day?.entries.Lamia.weatherConditions).toBeUndefined();
        expect(day?.entries.Lamia.precipProbability).toBeUndefined();
    });

    it("skips a wind zone without wind data", () => {
        const day = buildIconEuDay({
            forecasts: allStations({ wind: null }),
            forecastDate: TODAY,
        });

        expect(day?.entries.Evvoikos).toBeUndefined();
    });

    it("returns null when no area has a forecast for the day", () => {
        expect(
            buildIconEuDay({
                forecasts: allStations().map((station) => ({
                    ...station,
                    full_forecast: {
                        daily: { ...station.full_forecast.daily, time: ["2026-12-08"] },
                    },
                })),
                forecastDate: TODAY,
            })
        ).toBeNull();
        expect(buildIconEuDay({ forecasts: [], forecastDate: TODAY })).toBeNull();
    });
});
