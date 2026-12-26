import { StationResponse, WeatherDataResponse } from "@/types";
import { localiseStation } from "@/helpers/stationReading";

export const applyStationTranslations = (
    elem: WeatherDataResponse,
    lng: string
): WeatherDataResponse => ({
    ...elem,
    weather_station_id: localiseStation(elem.weather_station_id, lng),
});

export const buildWeatherData = (elem: WeatherDataResponse) => {
    return {
        dateCreated: elem.date_created,
        temperature: elem.temperature,
        humidity: elem.humidity,
        barometer: elem.barometer,
        percipitation: elem.percipitation,
        rainrate: elem.rainrate,
        windspd: elem.windspd,
        winddir: elem.winddir,
        station: elem.weather_station_id,
        weatherDescription: elem.weather_condition,
        assetId: elem.weather_condition_icon,
        full_forecast: null,
    };
};

export const getReversedCoordinates = (coordinates: [number, number]): [number, number] => {
    return [coordinates[1], coordinates[0]];
};

export const buildStation = (elem: StationResponse) => {
    return {
        id: elem.id,
        name: elem.name,
        location: elem.location,
        currentWeatherDescription: elem.accuweather_location.current_weather_description,
        currentWeatherConditionIcon: elem.accuweather_location.weather_condition_icon.asset,
        elevation: elem.elevation,
        translations: elem.translations,
    };
};
