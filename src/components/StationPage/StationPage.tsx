"use client";
import type { StationPageData } from "@/types";
import { useRouter } from "next/navigation";
import useRedirectToHomeOnBack from "@/hooks/useRedirectToHomeOnBack";
import { useT } from "@/i18n/client";

import { StationModalHeading } from "@/components/LiveWeatherConditions/components/StationModalHeading";
import { StationModalBody } from "@/components/LiveWeatherConditions/components/StationModalBody";
import { FrostForecast } from "@/components/LiveWeatherConditions/components/FrostForecast";
import StationPageInformation from "@/components/StationPage/components/StationPageInformation";
import StationPageMainContent from "@/components/StationPage/components/StationPageMainContent";
import StationSectionUnavailable from "@/components/StationPage/components/StationSectionUnavailable";
import LastDayGraph from "@/components/StationPage/LastDayGraph";

import {
    extremeValuesLastNDaysPerVariable,
    calculateRainyDays,
} from "@/helpers/stationPage/getExtremeValues";

export default function StationPage({
    conditions,
    monthReadings,
    historicalData,
    climateData,
}: StationPageData) {
    useRedirectToHomeOnBack();
    const router = useRouter();
    const { i18n } = useT("stationModal");
    const DAYS_FOR_EXTREME_CALCULATION = 7;

    const extremeTemperatureValues = extremeValuesLastNDaysPerVariable({
        weatherData: monthReadings,
        numberOfDays: DAYS_FOR_EXTREME_CALCULATION,
        variable: "temperature",
    });

    const { rainyDays } = calculateRainyDays({
        weatherData: monthReadings,
        numberOfDays: DAYS_FOR_EXTREME_CALCULATION,
    }) ?? { rainyDays: extremeTemperatureValues ? 0 : null };

    const extremeWindSpeedValues = extremeValuesLastNDaysPerVariable({
        weatherData: monthReadings,
        numberOfDays: DAYS_FOR_EXTREME_CALCULATION,
        variable: "windspd",
    });

    return (
        <main className="mt-4 md:container md:mx-auto">
            <div className="mx-2 mb-2 overflow-hidden rounded-xl bg-white pb-4 drop-shadow-md md:mx-0">
                <StationModalHeading
                    conditions={conditions}
                    variant="page"
                    language={i18n.language}
                    onBack={() => router.back()}
                />
                <StationModalBody reading={conditions.reading} variant="page" />
                <FrostForecast nights={conditions.frostNights} />
            </div>
            <div className="flex flex-wrap gap-2 mx-2 md:mx-0">
                <div className="my-2 w-full rounded-xl bg-white p-4 drop-shadow-md lg:w-[calc(33.333%-0.5rem)]">
                    <StationPageInformation
                        extremeTemperatureValues={extremeTemperatureValues}
                        extremeWindSpeedValues={extremeWindSpeedValues}
                        rainyDays={rainyDays}
                        stationMetadata={conditions.station}
                    ></StationPageInformation>
                </div>
                <div className="my-2 rounded-xl bg-white p-4 drop-shadow-md w-full lg:w-[calc(66.666%-0.5rem)]">
                    {monthReadings.length > 0 ? (
                        <LastDayGraph weatherData={monthReadings}></LastDayGraph>
                    ) : (
                        <StationSectionUnavailable />
                    )}
                </div>
                <StationPageMainContent
                    stationForecast={conditions.forecast}
                    stationWeather={monthReadings}
                    stationClimate={climateData}
                    historicalData={historicalData}
                    stationName={conditions.reading.name}
                />
            </div>
        </main>
    );
}
