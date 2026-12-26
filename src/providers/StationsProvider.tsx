"use client";
import { DataService } from "@/services/DataService";
import { useConfigurationStore } from "@/stores/configurationStore";
import { GroupedWarnings, Station, StationResponse, WeatherWarnings } from "@/types";
import { groupActiveWarningsByRegion } from "@/helpers/warnings/activeWarnings";
import { buildStation } from "@/utils/weatherDataFormatUtils";
import { useParams } from "next/navigation";
import { createContext, ReactElement, useContext, useEffect, useMemo, useState } from "react";
import configuration from "@/app/appConfig";

interface CurrentStationContextType {
    stations: Station[];
}

interface WarningsContextType {
    warnings: GroupedWarnings[];
}

const StationsContext = createContext<CurrentStationContextType>({
    stations: [],
});

const WarningsContext = createContext<WarningsContextType>({
    warnings: [],
});

type StationsProviderProps = {
    children: ReactElement<any>;
};

export const StationsProvider = ({ children }: StationsProviderProps) => {
    const dataService = new DataService();
    const [stations, setStations] = useState<Station[]>([]);
    const [unexpiredWarnings, setUnexpiredWarnings] = useState<WeatherWarnings[]>([]);
    const { featureFlags } = useConfigurationStore();
    const areWarningsEnabled = featureFlags.warnings?.showWarningsPanel;
    const params = useParams();
    const currentLanguage = Array.isArray(params.lng)
        ? params.lng[0]
        : (params.lng ?? configuration.defaultLocale);

    const fetchStationsData = async () => {
        await dataService
            .fetchWeatherStations()
            .then((response) => {
                const exportedStations = response
                    .map((elem: StationResponse) => {
                        return buildStation(elem);
                    })
                    .map((station) => {
                        if (currentLanguage && station.translations) {
                            const translation = station.translations.find(
                                (t) => t.languages_code === currentLanguage
                            );
                            if (translation) {
                                return { ...station, name: translation.name };
                            }
                        }
                        return station;
                    });
                setStations(exportedStations);
            })
            .catch((error) => {
                // TO-DO handle error properly
                console.log(error);
                setStations([]);
            });
    };

    const fetchWarnings = async () => {
        await dataService
            .fetchUnexpiredWarnings()
            .then(setUnexpiredWarnings)
            .catch((error) => {
                // TO-DO handle error properly
                console.log(error);
                setUnexpiredWarnings([]);
            });
    };

    useEffect(() => {
        fetchStationsData();
    }, []);

    useEffect(() => {
        if (areWarningsEnabled) {
            fetchWarnings();
        }
    }, [areWarningsEnabled]);

    const stationValue = useMemo(() => ({ stations }), [stations]);

    const warningsValue = useMemo(
        () => ({
            warnings: groupActiveWarningsByRegion(unexpiredWarnings, currentLanguage, new Date()),
        }),
        [unexpiredWarnings, currentLanguage]
    );

    return (
        <StationsContext.Provider value={stationValue}>
            <WarningsContext.Provider value={warningsValue}>{children}</WarningsContext.Provider>
        </StationsContext.Provider>
    );
};

export const useStationsProvider = () => {
    return useContext(StationsContext);
};

export const useWarningsProvider = () => {
    return useContext(WarningsContext);
};
