import { TemperatureColorList, WindColorList } from "../Colors";

const TEMPERATURE_LAYER_OPACITY = 0.4;
const WIND_LINE_OPACITY = 0.9;
const MINIMUM_CONTRAST = 3;

const BASEMAP = {
    land: [240, 236, 233],
    mountainShadow: [205, 200, 197],
    sea: [172, 205, 216],
};

const toRgb = (hex: string): number[] =>
    [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

const blend = (top: number[], bottom: number[], opacity: number): number[] =>
    top.map((channel, index) => channel * opacity + bottom[index] * (1 - opacity));

const luminance = (color: number[]): number => {
    const [red, green, blue] = color.map((channel) => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const contrast = (first: number[], second: number[]): number => {
    const [darker, lighter] = [luminance(first), luminance(second)].sort(
        (left, right) => left - right
    );
    return (lighter + 0.05) / (darker + 0.05);
};

describe("WindColorList", () => {
    it.each(WindColorList)("%s stays visible over every temperature colour", (windColor) => {
        const contrasts = TemperatureColorList.flatMap((temperatureColor) =>
            Object.values(BASEMAP).map((basemapColor) => {
                const background = blend(
                    toRgb(temperatureColor),
                    basemapColor,
                    TEMPERATURE_LAYER_OPACITY
                );
                return contrast(blend(toRgb(windColor), background, WIND_LINE_OPACITY), background);
            })
        );

        expect(Math.min(...contrasts)).toBeGreaterThanOrEqual(MINIMUM_CONTRAST);
    });
});
