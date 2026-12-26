const BEAUFORT_LOWER_BOUNDS_KMH = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118];

export const kmhToBeaufort = (windSpeedKmh: number): number => {
    const rounded = Math.round(windSpeedKmh);
    return BEAUFORT_LOWER_BOUNDS_KMH.filter((bound) => rounded >= bound).length;
};
