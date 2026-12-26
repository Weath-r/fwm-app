import type { StationReading, WeatherDataResponse } from "@/types";
import { stationUrlSegment } from "@/helpers/stationUrlSegment";
import { kmhToBeaufort } from "@/utils/weatherConvertUnits";

type Translation = { languages_code: string; name: string };

const translatedName = (
    translations: Translation[] | null | undefined,
    lng: string,
    fallback: string
): string =>
    translations?.find((translation) => translation.languages_code === lng)?.name || fallback;

const roundToOneDecimal = (value: number): number => Math.round(value * 10) / 10;

export const localiseStation = <Station extends WeatherDataResponse["weather_station_id"]>(
    station: Station,
    lng: string
): Station => ({
    ...station,
    name: translatedName(station.translations, lng, station.name),
    prefecture_id: {
        ...station.prefecture_id,
        label: translatedName(station.prefecture_id.translations, lng, station.prefecture_id.label),
    },
});

export const toStationReading = (record: WeatherDataResponse, lng: string): StationReading => {
    const station = record.weather_station_id;
    const localisedStation = localiseStation(station, lng);

    return {
        stationId: station.id,
        name: localisedStation.name,
        urlSegment: stationUrlSegment(station),
        prefecture: {
            key: station.prefecture_id.label,
            name: localisedStation.prefecture_id.label,
        },
        headerImageId: station.header_bg,
        clusterId: station.cluster,
        temperature: record.temperature,
        temperatureChange: record.temp_difference,
        humidity: record.humidity,
        pressure: record.barometer,
        rainMm: record.percipitation === null ? null : roundToOneDecimal(record.percipitation),
        windSpeedKmh: record.windspd,
        windBeaufort: record.windspd === null ? null : kmhToBeaufort(record.windspd),
        windDirection: record.winddir,
        conditionText: record.weather_condition ?? "",
        conditionIcon: record.weather_condition_icon ?? "",
        recordedAt: record.date_created,
    };
};
