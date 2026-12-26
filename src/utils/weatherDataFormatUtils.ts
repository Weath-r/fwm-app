import { StationResponse } from "@/types";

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
