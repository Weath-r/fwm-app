import type { ClimateWeatherData } from "./climateWeatherData";
import type { StationReading } from "./stationReading";
import type {
    StationEnvironmentalConditions,
    MonthReading,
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
    monthReadings: MonthReading[];
    historicalData: WeatherHistoricalData[];
    climateData: ClimateWeatherData[];
};
