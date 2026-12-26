import { kmhToBeaufort } from "../weatherConvertUnits";

describe("kmhToBeaufort", () => {
    it.each([
        [0, 0],
        [0.4, 0],
        [0.6, 1],
        [1, 1],
        [3, 1],
        [5.4, 1],
        [5.6, 2],
        [6, 2],
        [8, 2],
        [11.4, 2],
        [12, 3],
        [19, 3],
        [20, 4],
        [28, 4],
        [28.9, 5],
        [29, 5],
        [39, 6],
        [50, 7],
        [62, 8],
        [75, 9],
        [88, 9],
        [89, 10],
        [102, 10],
        [103, 11],
        [117, 11],
        [118, 12],
        [201, 12],
    ])("converts %s km/h to %s Bft", (windSpeedKmh, beaufort) => {
        expect(kmhToBeaufort(windSpeedKmh)).toBe(beaufort);
    });
});
