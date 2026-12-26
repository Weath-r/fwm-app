import { Station, StationResponse } from "@/types";

export const getReversedCoordinates = (coordinates: [number, number]): [number, number] => {
    return [coordinates[1], coordinates[0]];
};

// Stations without a location cannot be placed on the map.
export const buildStation = (elem: StationResponse): Station | null =>
    elem.location && {
        id: elem.id,
        name: elem.name,
        location: elem.location,
        currentWeatherDescription: elem.accuweather_location?.current_weather_description ?? "",
        currentWeatherConditionIcon: elem.accuweather_location?.weather_condition_icon?.asset ?? "",
        translations: elem.translations,
    };
