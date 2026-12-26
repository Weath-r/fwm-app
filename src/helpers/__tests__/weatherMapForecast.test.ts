import {
    currentForecastHour,
    forecastDayMarks,
    heightEffect,
    parseForecastHours,
    resampleGrid,
    stationErrorGrid,
    stationForecastErrors,
    temperatureGrid,
} from "../weatherMapForecast";
import dayjs from "@/utils/dateTimeUtils";
import type { ForecastGFSData, WeatherDataResponse } from "@/types";

const createForecast = (run: string, offsets: number[]): ForecastGFSData =>
    Object.fromEntries(offsets.map((offset) => [`${run}_${String(offset).padStart(3, "0")}`, []]));

const allOffsets = Array.from({ length: 49 }, (_item, offset) => offset);
const hours = parseForecastHours(createForecast("2026122600", allOffsets));

describe("parseForecastHours", () => {
    it("reads each key as hours after the UTC run time", () => {
        expect(hours).toHaveLength(49);
        expect(hours[0]).toEqual({
            key: "2026122600_000",
            offset: 0,
            time: Date.UTC(2026, 11, 26, 0),
        });
        expect(hours[48]).toEqual({
            key: "2026122600_048",
            offset: 48,
            time: Date.UTC(2026, 11, 28, 0),
        });
    });

    it("orders the hours and ignores keys in another format", () => {
        const forecast = { ...createForecast("2026122606", [2, 0, 1]), metadata: [] };

        expect(parseForecastHours(forecast).map((hour) => hour.offset)).toEqual([0, 1, 2]);
    });

    it("keeps hours one hour apart across a clock change", () => {
        const springForward = parseForecastHours(createForecast("2026032818", allOffsets));

        springForward.slice(1).forEach((hour, index) => {
            expect(hour.time - springForward[index].time).toBe(3_600_000);
        });
    });

    it("returns no hours for an empty file", () => {
        expect(parseForecastHours({})).toEqual([]);
    });
});

describe("currentForecastHour", () => {
    it.each([
        ["on the hour", "2026-12-26T08:00:00Z", 8],
        ["during the hour", "2026-12-26T08:59:59Z", 8],
        ["with a file that has already ended", "2026-12-30T10:00:00Z", 48],
        ["with a file that has not started", "2026-12-25T20:00:00Z", 0],
    ])("picks the right hour %s", (_case, now, offset) => {
        expect(currentForecastHour(hours, new Date(now))?.offset).toBe(offset);
    });

    it("returns null without hours", () => {
        expect(currentForecastHour([], new Date())).toBeNull();
    });
});

describe("forecastDayMarks", () => {
    it("names the day on the first hour and wherever the local day changes", () => {
        const marks = forecastDayMarks(hours);
        const named = hours.filter((hour) => marks[hour.offset] !== "");

        expect(Object.keys(marks)).toHaveLength(49);
        expect(named[0].offset).toBe(0);
        named.slice(1).forEach((hour) => {
            const previousHour = hours[hour.offset - 1];
            expect(dayjs(hour.time).date()).not.toBe(dayjs(previousHour.time).date());
        });
        expect(named.length).toBeGreaterThanOrEqual(3);
    });
});

describe("stationForecastErrors", () => {
    const createRecord = (
        temperature: unknown,
        humidity: unknown = 80,
        location: unknown = { type: "Point", coordinates: [22.5, 38.7] }
    ) => ({ weather_station_id: { location }, temperature, humidity }) as WeatherDataResponse;

    it("compares each reading with the forecast at the station", () => {
        const secondStation = createRecord(9, 80, { type: "Point", coordinates: [23, 39] });
        const errors = stationForecastErrors([createRecord(2), secondStation], (lat) =>
            lat === 38.7 ? 10 : 8
        );

        expect(errors).toEqual([
            { lat: 38.7, lng: 22.5, error: 8 },
            { lat: 39, lng: 23, error: -1 },
        ]);
    });

    it.each([
        ["no temperature", createRecord(null)],
        ["an impossible temperature", createRecord(85)],
        ["a sensor that reports only zeros", createRecord(0, 0)],
        ["no humidity", createRecord(0, null)],
        ["no station location", createRecord(5, 80, null)],
    ])("ignores a record with %s", (_case, record) => {
        expect(stationForecastErrors([record], () => 10)).toEqual([]);
    });
});

describe("temperatureGrid", () => {
    const corner = { lo1: 21, dx: 1, dy: 1, nx: 2, ny: 2 };

    it.each([
        ["south to north", { ...corner, la1: 38, la2: 39 }, [273.15, 274.15, 283.15, 284.15]],
        ["north to south", { ...corner, la1: 39, la2: 38 }, [283.15, 284.15, 273.15, 274.15]],
    ])("reads a file whose rows run %s, in Celsius", (_case, header, data) => {
        const grid = temperatureGrid({ header, data });

        expect(grid).toMatchObject({ south: 38, west: 21, step: 1, columns: 2, rows: 2 });
        [0, 1, 10, 11].forEach((celsius, index) =>
            expect(grid.values[index]).toBeCloseTo(celsius, 1)
        );
    });
});

describe("resampleGrid", () => {
    const grid = { south: 38, west: 21, step: 1, columns: 2, rows: 2, values: [0, 10, 20, 30] };

    it("keeps the grid points and averages between them", () => {
        expect(Array.from(resampleGrid(grid, [38, 38.5, 39], [21, 21.5, 22]))).toEqual([
            0, 5, 10, 10, 15, 20, 20, 25, 30,
        ]);
    });

    it("has no value outside the grid", () => {
        expect(resampleGrid(grid, [37.9], [21])[0]).toBeNaN();
        expect(resampleGrid(grid, [38], [22.1])[0]).toBeNaN();
    });
});

describe("heightEffect", () => {
    const area = { south: 38, west: 21, step: 1, columns: 3, rows: 3 };
    const flat = (metres: number) => ({ ...area, values: new Float32Array(9).fill(metres) });

    it("cools a peak only by its height above the model's terrain", () => {
        const effect = heightEffect({ terrain: flat(2000), model: flat(800) }, [39], [22])[0];

        expect(effect).toBeCloseTo(-7.8, 3);
    });

    it("warms a valley below the model's terrain", () => {
        const effect = heightEffect({ terrain: flat(100), model: flat(500) }, [39], [22])[0];

        expect(effect).toBeCloseTo(2.6, 3);
    });

    it("fades out at the edge of the height map and is zero beyond it", () => {
        const heights = { terrain: flat(2000), model: flat(800) };

        expect(heightEffect(heights, [38.125], [22])[0]).toBeCloseTo(-3.9, 3);
        expect(heightEffect(heights, [38], [22])[0]).toBeCloseTo(0, 5);
        expect(heightEffect(heights, [37], [22])[0]).toBe(0);
    });
});

describe("stationErrorGrid", () => {
    const area = { south: 38, west: 21, step: 0.5, columns: 9, rows: 5 };
    const errors = [
        { lat: 38.5, lng: 21.5, error: 4 },
        { lat: 39, lng: 21.5, error: 2 },
        { lat: 38.5, lng: 22, error: -1 },
    ];

    it("matches the error at each station and has no effect 100 km away", () => {
        const grid = stationErrorGrid(errors, area);

        errors.forEach(({ lat, lng, error }) =>
            expect(resampleGrid(grid, [lat], [lng])[0]).toBeCloseTo(error, 1)
        );
        expect(resampleGrid(grid, [38.5], [25])[0]).toBe(0);
    });

    it("is zero everywhere without stations", () => {
        expect(Array.from(stationErrorGrid([], area).values).every((value) => value === 0)).toBe(
            true
        );
    });
});
