import type { ClimateWeatherData } from "./climateWeatherData";
import type { StationReading } from "./stationReading";
import type {
    StationEnvironmentalConditions,
    WeatherDataResponse,
    WeatherHistoricalData,
    WeatherStation,
} from "./weatherData";
import type { ForecastStructure } from "./weatherForecast";

export type StationConditions = {
    reading: StationReading;
    station: WeatherStation;
    forecast: ForecastStructure | null;
    frostLevel: number | null;
    environment: StationEnvironmentalConditions;
};

export type StationPageData = {
    conditions: StationConditions;
    monthReadings: WeatherDataResponse[];
    historicalData: WeatherHistoricalData[];
    climateData: ClimateWeatherData[];
};
