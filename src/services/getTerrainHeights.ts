import type { RegularGrid, TerrainHeights } from "@/types";

const TERRAIN_FILE = "/assets/weather-map/heights.bin";
const METRES_PER_UNIT = 10;

const TERRAIN_AREA: Omit<RegularGrid, "values"> = {
    south: 37.75,
    west: 20.5,
    step: 0.01,
    columns: 451,
    rows: 226,
};

const MODEL_HEIGHTS: RegularGrid = {
    south: 37.5,
    west: 20.25,
    step: 0.25,
    columns: 21,
    rows: 12,
    values: [
        0, 0, 0, 0, 0, 14, 337, 640, 917, 761, 145, 169, 287, 51, 0, 0, 1, 4, 1, 13, 44, 0, 0, 99,
        4, 15, 142, 475, 821, 946, 795, 328, 471, 28, 2, 17, 85, 2, 0, 38, 120, 4, 0, 1, 26, 0, 11,
        188, 627, 1005, 1184, 826, 138, 175, 195, 103, 237, 118, 35, 276, 46, 5, 0, 3, 336, 62, 1,
        1, 5, 247, 417, 39, 3, 100, 320, 395, 397, 320, 52, 131, 9, 0, 0, 0, 0, 11, 10, 34, 99, 304,
        478, 721, 849, 754, 643, 281, 201, 131, 241, 356, 78, 0, 0, 0, 0, 0, 14, 107, 393, 259, 580,
        1033, 1148, 1076, 584, 282, 125, 83, 217, 105, 86, 1, 24, 14, 0, 0, 0, 0, 33, 88, 444, 689,
        1002, 783, 460, 511, 552, 90, 168, 10, 3, 1, 0, 19, 0, 0, 0, 7, 135, 319, 368, 743, 1089,
        931, 323, 217, 392, 241, 99, 127, 4, 5, 8, 3, 0, 0, 0, 0, 155, 463, 664, 802, 1265, 1065,
        205, 131, 159, 177, 178, 332, 27, 0, 0, 1, 1, 0, 0, 2, 0, 486, 514, 683, 1017, 1335, 722,
        547, 553, 226, 221, 476, 13, 0, 0, 0, 0, 0, 0, 0, 1, 1, 657, 810, 1021, 1381, 1059, 630,
        706, 670, 887, 897, 22, 0, 6, 56, 51, 69, 0, 0, 0, 5, 23, 818, 913, 1219, 1266, 857, 757,
        762, 754, 858, 125, 0, 6, 28, 51, 41, 14, 46, 0, 0, 0, 0,
    ],
};

export const getTerrainHeights = async (): Promise<TerrainHeights> => {
    const response = await fetch(TERRAIN_FILE);
    if (!response.ok) {
        throw new Error(`Request failed for ${TERRAIN_FILE}: ${response.status}`);
    }
    const units = new Uint8Array(await response.arrayBuffer());
    if (units.length !== TERRAIN_AREA.columns * TERRAIN_AREA.rows) {
        throw new Error(`${TERRAIN_FILE} does not match TERRAIN_AREA`);
    }
    return {
        terrain: {
            ...TERRAIN_AREA,
            values: Float32Array.from(units, (unit) => unit * METRES_PER_UNIT),
        },
        model: MODEL_HEIGHTS,
    };
};
