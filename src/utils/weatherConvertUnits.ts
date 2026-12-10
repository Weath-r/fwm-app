import { windPlotBands } from "@/helpers/graphHelpers";

export const calculateWindToBft = (windSpeed: number): number => {
    const band = windPlotBands.find((band) => windSpeed >= band.from && windSpeed < band.to);
    if (band) {
        return parseInt(band.label.text);
    }
    return 0;
};

const BEAUFORT_LOWER_BOUNDS_KMH = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118];

export const kmhToBeaufort = (windSpeedKmh: number): number => {
    const rounded = Math.round(windSpeedKmh);
    return BEAUFORT_LOWER_BOUNDS_KMH.filter((bound) => rounded >= bound).length;
};
