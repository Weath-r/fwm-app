import { useAppStore } from "@/hooks/useAppStore";
import { useShallow } from "zustand/shallow";
import { DataService } from "@/services/DataService";
import { StationReading, WeatherDataResponse } from "@/types";
import { toStationReading } from "@/helpers/stationReading";
import { useMemo, useState, useEffect } from "react";
import StationsTableData from "./components/StationsTableData";
import { getColumns, type StationColumn } from "./components/StationTableColumns";
import { useT } from "@/i18n/client";

const getStationsTable = (
    title: string,
    weatherTableData: StationReading[],
    columns: StationColumn[],
    activeText: string
) => {
    return (
        <div className="mx-4 mt-4 md:container md:mx-auto">
            <h2 className="mb-4 text-2xl text-primary">
                {title}
                <small className="block text-sm lowercase text-primary opacity-60">
                    {weatherTableData.length} {activeText}
                </small>
            </h2>
            <div className="my-4 w-full overflow-x-scroll rounded-xl bg-white p-4 drop-shadow-md md:overflow-x-auto">
                <StationsTableData
                    title={title}
                    data={weatherTableData}
                    columns={columns}
                ></StationsTableData>
            </div>
        </div>
    );
};

export default function StationsPage() {
    const dataService = new DataService();
    const [latestRecords, setLatestRecords] = useState<WeatherDataResponse[]>([]);
    const { favouriteStations, isStationFavourite, handleFavouriteStationButton } = useAppStore(
        useShallow((state) => ({
            favouriteStations: state.favouriteStations,
            isStationFavourite: state.isStationFavourite,
            handleFavouriteStationButton: state.handleFavouriteStationButton,
        }))
    );
    const { i18n } = useT("common");
    const { i18n: i18nConditions } = useT("weather_conditions");
    const selectedLanguage = i18n.language;

    const getWeatherData = async () => {
        await dataService
            .fetchWeatherStationsWithData()
            .then((response) => {
                setLatestRecords(response);
            })
            .catch((error) => {
                // TO-DO handle error properly
                console.log(error);
                return setLatestRecords([]);
            });
    };

    useEffect(() => {
        getWeatherData();
    }, []);

    const weatherTableData = useMemo(
        () => latestRecords.map((record) => toStationReading(record, selectedLanguage)),
        [latestRecords, selectedLanguage]
    );

    const favSet = new Set(favouriteStations);
    const favStations: StationReading[] = [];
    const remainingStations: StationReading[] = [];

    weatherTableData.forEach((station) => {
        if (favSet.has(station.stationId)) {
            favStations.push(station);
        } else {
            remainingStations.push(station);
        }
    });

    const columns = useMemo(
        () =>
            getColumns(
                "Stations list",
                handleFavouriteStationButton,
                isStationFavourite,
                i18n,
                i18nConditions,
                selectedLanguage
            ),
        [handleFavouriteStationButton, isStationFavourite, i18n, i18nConditions, selectedLanguage]
    );
    const favColumns = useMemo(
        () =>
            getColumns(
                "My Favourite list",
                handleFavouriteStationButton,
                isStationFavourite,
                i18n,
                i18nConditions,
                selectedLanguage
            ),
        [handleFavouriteStationButton, isStationFavourite, i18n, i18nConditions, selectedLanguage]
    );
    const favStationsTitle = i18n.getFixedT(
        selectedLanguage,
        "common"
    )("StationsPage.favoriteStationsTitle");
    const stationsListTitle = i18n.getFixedT(
        selectedLanguage,
        "common"
    )("StationsPage.stationsListTitle");
    const activeText = i18n.getFixedT(selectedLanguage, "common")("StationsPage.active");
    return (
        <>
            {favouriteStations.length > 0 &&
                getStationsTable(favStationsTitle, favStations, favColumns, activeText)}
            {getStationsTable(stationsListTitle, remainingStations, columns, activeText)}
        </>
    );
}
