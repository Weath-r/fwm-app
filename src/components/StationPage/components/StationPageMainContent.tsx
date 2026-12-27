import {
    ClimateWeatherData,
    MonthReading,
    ForecastStructure,
    WeatherHistoricalData,
} from "@/types";
import * as Tabs from "@radix-ui/react-tabs";
import { useT } from "@/i18n/client";

import MonthGraph from "@/components/StationPage/MonthGraph";
import StationPageClimateSummary from "@/components/StationPage/components/StationPageClimateSummary";
import { StationWeatherForecastDetails } from "@/components/LiveWeatherConditions/StationWeatherForecastDetails";
import StationSectionUnavailable from "@/components/StationPage/components/StationSectionUnavailable";
import StationPageHistoricalData from "@/components/StationPage/components/StationPageHistoricalData";

import { useState } from "react";

type StationPageMainContentProps = {
    stationForecast: ForecastStructure | null;
    stationWeather: MonthReading[];
    stationClimate: ClimateWeatherData[];
    historicalData: WeatherHistoricalData[];
    stationName: string;
};

export default function StationPageMainContent({
    stationForecast,
    stationWeather,
    stationClimate,
    stationName,
    historicalData,
}: StationPageMainContentProps) {
    const [activeTab, setActiveTab] = useState("forecast");
    const { t } = useT("station");

    const tabs = [
        {
            value: "forecast",
            label: t("tabs.forecast"),
        },
        {
            value: "graphs",
            label: t("tabs.graphs"),
        },
        {
            value: "history",
            label: t("tabs.history"),
        },
        {
            value: "climate",
            label: t("tabs.climatology"),
        },
    ];

    return (
        <Tabs.Root
            className="flex flex-col gap-4 w-full"
            value={activeTab}
            onValueChange={setActiveTab}
        >
            <Tabs.List
                className="flex justify-between overflow-x-auto text-sm sm:justify-start sm:gap-2 sm:text-base"
                aria-label="Station tabs"
            >
                {tabs.map((tab) => {
                    const activeClass =
                        activeTab === tab.value
                            ? "border-b-2 border-primary text-primary font-semibold"
                            : "text-primary/70";
                    return (
                        <Tabs.Trigger
                            key={tab.value}
                            className={`flex cursor-pointer select-none justify-center items-center px-1 py-2 sm:p-2 ${activeClass}`}
                            value={tab.value}
                        >
                            {tab.label}
                        </Tabs.Trigger>
                    );
                })}
            </Tabs.List>
            <Tabs.Content
                className="grow rounded-b-md text-primary outline-none mb-4"
                value="forecast"
            >
                <div className="w-full rounded-xl bg-white p-4 drop-shadow-md">
                    <StationWeatherForecastDetails
                        forecast={stationForecast}
                        station={stationName}
                    />
                </div>
            </Tabs.Content>
            <Tabs.Content className="grow outline-none w-full" value="graphs">
                <section>
                    <div className="w-full rounded-xl bg-white p-4 drop-shadow-md">
                        {stationWeather.length > 0 ? (
                            <MonthGraph weatherData={stationWeather}></MonthGraph>
                        ) : (
                            <StationSectionUnavailable />
                        )}
                    </div>
                </section>
            </Tabs.Content>
            <Tabs.Content
                className="grow rounded-b-md text-primary outline-none focus:shadow-black"
                value="climate"
            >
                <div className="w-full rounded-xl bg-white p-4 drop-shadow-md">
                    {stationClimate.length > 0 ? (
                        <StationPageClimateSummary
                            climateData={stationClimate}
                            weatherStation={stationName}
                        ></StationPageClimateSummary>
                    ) : (
                        <StationSectionUnavailable />
                    )}
                </div>
            </Tabs.Content>
            <Tabs.Content
                className="grow rounded-b-md text-primary outline-none focus:shadow-black"
                value="history"
            >
                <div className="w-full rounded-xl bg-white p-4 drop-shadow-md">
                    {historicalData.length > 0 ? (
                        <StationPageHistoricalData
                            historicalData={historicalData}
                        ></StationPageHistoricalData>
                    ) : (
                        <StationSectionUnavailable />
                    )}
                </div>
            </Tabs.Content>
        </Tabs.Root>
    );
}
