import { buildForecastSlots, buildStationForecast } from "../stationForecast";
import type { ForecastStructure } from "@/types";

const createForecast = (
    firstDay: string,
    numberOfDays: number,
    overrides: Partial<ForecastStructure["hourly"]> = {}
): ForecastStructure => {
    const [year, month, day] = firstDay.split("-").map(Number);
    const days = Array.from({ length: numberOfDays }, (_item, index) =>
        new Date(Date.UTC(year, month - 1, day + index)).toISOString().slice(0, 10)
    );
    const time = days.flatMap((date) =>
        Array.from({ length: 24 }, (_item, hour) => `${date}T${String(hour).padStart(2, "0")}:00`)
    );
    const fill = (value: number) => time.map(() => value);

    return {
        hourly: {
            time,
            temperature_2m: time.map((_time, index) => index),
            forecastIcon: time.map((_time, index) => `icon-${index}`),
            wind_speed_10m: fill(12),
            wind_direction_10m: fill(270),
            rain: fill(0),
            showers: fill(0),
            snowfall: fill(0),
            ...overrides,
        },
        daily: {
            time: days,
            temperature_2m_max: days.map((_day, index) => 20 + index),
            temperature_2m_min: days.map((_day, index) => 10 + index),
        },
    } as unknown as ForecastStructure;
};

const forecast = createForecast("2026-12-26", 3);
const hourLabels = (now: string, dayIndex = 0) =>
    buildStationForecast(forecast, new Date(now), "en")[dayIndex].hours.map((hour) => hour.label);

describe("buildStationForecast", () => {
    it("shows today's remaining hours in Greek time", () => {
        const days = buildStationForecast(forecast, new Date("2026-12-26T15:37:00Z"), "en");

        expect(days.map((day) => day.key)).toEqual(["2026-12-26", "2026-12-27", "2026-12-28"]);
        expect(days[0].hours.map((hour) => hour.label)).toEqual([
            "18:00",
            "19:00",
            "20:00",
            "21:00",
            "22:00",
            "23:00",
        ]);
        expect(days[0]).toMatchObject({ label: "Sat, 26", maxTemperature: 20, minTemperature: 10 });
        expect(days[0].hours[0]).toMatchObject({
            temperature: 18,
            conditionIcon: "icon-18",
            windSpeedKmh: 12,
            windDirection: 270,
        });
    });

    it("names the days in the page's language", () => {
        const days = buildStationForecast(forecast, new Date("2026-12-26T15:37:00Z"), "el");

        expect(days.map((day) => day.label)).toEqual(["Σαβ, 26", "Κυρ, 27", "Δευ, 28"]);
    });

    it("keeps the last hour of today until 23:10", () => {
        expect(hourLabels("2026-12-26T21:05:00Z")).toEqual(["23:00"]);
    });

    it("opens on the whole of tomorrow after 23:10", () => {
        const days = buildStationForecast(forecast, new Date("2026-12-26T21:30:00Z"), "en");

        expect(days.map((day) => day.key)).toEqual(["2026-12-27", "2026-12-28"]);
        expect(days[0].hours).toHaveLength(24);
        expect(days[0].hours[0].label).toBe("00:00");
    });

    it("moves to the new day at midnight in Greece, not in UTC", () => {
        const days = buildStationForecast(forecast, new Date("2026-12-26T22:30:00Z"), "en");

        expect(days[0].key).toBe("2026-12-27");
        expect(days[0].hours[0].label).toBe("01:00");
        expect(days[0].hours).toHaveLength(23);
    });

    it("uses summer time in summer", () => {
        const summer = createForecast("2026-07-10", 1);
        const [today] = buildStationForecast(summer, new Date("2026-07-10T15:37:00Z"), "en");

        expect(today.hours[0].label).toBe("19:00");
    });

    it.each([
        ["spring", "2026-03-29", "2026-03-28T20:00:00Z"],
        ["autumn", "2026-10-25", "2026-10-24T20:00:00Z"],
    ])("keeps every hour on its own day across the %s clock change", (_case, date, now) => {
        const days = buildStationForecast(createForecast(date, 2), new Date(now), "en");

        expect(days.map((day) => day.key)).toHaveLength(2);
        expect(days[0].key).toBe(date);
        expect(days[0].hours).toHaveLength(24);
        expect(days[1].hours).toHaveLength(24);
    });

    it("adds rain and showers without rounding noise", () => {
        const values = forecast.hourly.time.map(() => 0.1);
        const wet = createForecast("2026-12-26", 1, {
            rain: values,
            showers: values.map(() => 0.2),
        });
        const [today] = buildStationForecast(wet, new Date("2026-12-26T10:00:00Z"), "en");

        expect(today.hours[0].precipitation).toEqual({ value: 0.3, unit: "mm" });
    });

    it.each([
        [1.5, { value: 2, unit: "cm" }],
        [1.6, { value: 0.5, unit: "mm" }],
    ])("shows fresh snow at %s°C as %p", (temperature, precipitation) => {
        const fill = (value: number) => Array.from({ length: 24 }, () => value);
        const snowy = createForecast("2026-12-26", 1, {
            temperature_2m: fill(temperature),
            snowfall: fill(2),
            rain: fill(0.5),
        });
        const [today] = buildStationForecast(snowy, new Date("2026-12-26T10:00:00Z"), "en");

        expect(today.hours[0].precipitation).toEqual(precipitation);
    });

    it("has no days without a forecast or when the forecast has ended", () => {
        expect(buildStationForecast(null, new Date(), "en")).toEqual([]);
        expect(buildStationForecast(createForecast("2026-12-26", 0), new Date(), "en")).toEqual([]);
        expect(buildStationForecast(forecast, new Date("2027-01-05T10:00:00Z"), "en")).toEqual([]);
    });
});

describe("buildForecastSlots", () => {
    it("returns the next four six-hour slots in Greek time", () => {
        expect(buildForecastSlots(forecast, new Date("2026-12-26T15:37:00Z"))).toEqual([
            { time: "18:00", temp: 18, assetId: "icon-18", hour: "18:00" },
            { time: "+1 00:00", temp: 24, assetId: "icon-24", hour: "00:00" },
            { time: "+1 06:00", temp: 30, assetId: "icon-30", hour: "06:00" },
            { time: "+1 12:00", temp: 36, assetId: "icon-36", hour: "12:00" },
        ]);
    });

    it("leaves out slots the forecast does not cover", () => {
        const oneDay = createForecast("2026-12-26", 1);

        expect(
            buildForecastSlots(oneDay, new Date("2026-12-26T15:37:00Z")).map((slot) => slot.time)
        ).toEqual(["18:00", "+1 00:00"]);
        expect(buildForecastSlots(undefined, new Date())).toEqual([]);
    });
});
