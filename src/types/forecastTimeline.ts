export type ForecastTimelineHour = {
    key: string;
    offset: number;
    time: number;
};

export type StationForecastError = {
    lat: number;
    lng: number;
    error: number;
};

export type RegularGrid = {
    south: number;
    west: number;
    step: number;
    columns: number;
    rows: number;
    values: ArrayLike<number>;
};

export type TerrainHeights = {
    terrain: RegularGrid;
    model: RegularGrid;
};
