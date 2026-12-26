export type GfsForecastObject = {
    data: number[];
    header: {
        lo1: number;
        la1: number;
        la2: number;
        dx: number;
        dy: number;
        nx: number;
        ny: number;
    };
};

export type ForecastGFSData = {
    [k: string]: GfsForecastObject[];
};

type ForecastHourlyUnits = {
    time: string;
    temperature_2m: string;
    pressure_msl: string;
    relative_humidity_2m: string;
    wind_speed_10m: string;
    wind_direction_10m: string;
    wind_gusts_10m: string;
    rain: string;
    showers: string;
    snowfall: string;
    dew_point_2m: string;
    cloud_cover: string;
};

export type ForecastHourly = {
    time: string[];
    temperature_2m: number[];
    forecastIcon: string[];
    pressure_msl: number[];
    relative_humidity_2m: number[];
    wind_speed_10m: number[];
    wind_direction_10m: number[];
    wind_gusts_10m: number[];
    rain: number[];
    showers: number[];
    snowfall: number[];
    dew_point_2m: number[];
    cloud_cover: number[];
};

export type ForecastDailyUnits = {
    time: string;
    temperature_2m_max: string;
    temperature_2m_min: string;
    rain_sum: string;
    snowfall_sum: string;
    wind_speed_10m_max: string;
    wind_gusts_10m_max: string;
    wind_direction_10m_dominant: string;
    showers_sum: string;
    precipitation_probability_max: string;
};

export type ForecastDaily = {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    forecastIcon: string[];
    rain_sum: number[];
    snowfall_sum: number[];
    wind_speed_10m_max: number[];
    wind_gusts_10m_max: number[];
    wind_direction_10m_dominant: number[];
    showers_sum: number[];
    precipitation_probability_max: number[];
};

export type ForecastStructure = {
    hourly_units: ForecastHourlyUnits;
    hourly: ForecastHourly;
    daily_units: ForecastDailyUnits;
    daily: ForecastDaily;
};

export type WeatherForecastResponse = {
    station_id: number;
    full_forecast: ForecastStructure;
};

export type ElevationKnownPoints = {
    lng: number;
    lat: number;
    elevation: number;
};
