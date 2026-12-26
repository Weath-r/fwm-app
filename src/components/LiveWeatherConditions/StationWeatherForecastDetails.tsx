"use client";
import { Measurements, StationPageForecastData } from "@/types";
import { useState } from "react";
import { useT } from "@/i18n/client";
import { buildStationForecast } from "@/helpers/stationForecast";

import BaseWeatherIcon from "@/components/BaseComponents/BaseWeatherIcon";
import SvgInline from "@/components/Common/SvgInline";
import CommonButton from "@/components/Common/CommonButton";

export function StationWeatherForecastDetails({
    variant = "page",
    forecast,
    station,
}: StationPageForecastData & { variant?: "page" | "modal" }) {
    const { i18n } = useT("stationModal");
    const selectedLanguage = i18n.language;
    const title = i18n.getFixedT(selectedLanguage, "stationModal")("nextDays");
    const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);

    const days = buildStationForecast(forecast, new Date(), selectedLanguage);
    const selectedDay = days.find((day) => day.key === selectedDayKey) ?? days[0];

    return (
        <div className="px-4 pb-6 pt-5">
            <h4 className="mb-3 text-xs font-extrabold uppercase tracking-wide text-primary">
                {title}
            </h4>
            {selectedDay && (
                <section>
                    <div className="flex gap-2 overflow-x-auto pb-1.5">
                        {days.map((day) => {
                            const isActive = day.key === selectedDay.key;
                            return (
                                <div key={day.key} className="relative w-full min-w-[76px]">
                                    <CommonButton
                                        color="primary"
                                        className={`w-full rounded-xl p-2 text-sm ${
                                            isActive ? "!bg-primary !text-white" : "bg-light_white"
                                        }`}
                                        handleClick={() => setSelectedDayKey(day.key)}
                                    >
                                        <div className="flex h-12 items-center gap-4 md:h-16">
                                            <div className="w-full">
                                                <p className="text-sm font-bold">{day.label}</p>
                                            </div>
                                            {day.maxTemperature !== null && (
                                                <div className="flex w-full flex-col">
                                                    <p>{day.maxTemperature}</p>
                                                    <p>{day.minTemperature}</p>
                                                </div>
                                            )}
                                        </div>
                                    </CommonButton>
                                    {isActive && (
                                        <span className="pointer-events-none absolute inset-x-[22%] bottom-[-5px] h-[3px] rounded bg-accent shadow-[0_0_12px_#3FB6C4]" />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    <div
                        className={`my-2 h-fit ${
                            variant === "modal"
                                ? ""
                                : "max-h-[350px] overflow-y-auto md:max-h-[300px]"
                        }`}
                        key={selectedDay.key}
                    >
                        {selectedDay.hours.map((hour) => (
                            <div
                                key={`${hour.label}-${hour.time}`}
                                className="flex items-center justify-between gap-2 border-b border-[#eef1f2] py-3 last:border-b-0"
                            >
                                <p className="text-primary/60">{hour.label}</p>
                                <div className="size-10">
                                    <BaseWeatherIcon
                                        assetId={hour.conditionIcon}
                                        weatherDescriptionText={station}
                                    ></BaseWeatherIcon>
                                </div>
                                <p className="text-primary">
                                    {hour.temperature}
                                    <span className="ml-1 text-sm">{Measurements.CELCIUS}</span>
                                </p>
                                <div className="flex items-center">
                                    <div className="h-4 w-6">
                                        <SvgInline
                                            path="/weather_icons/wind.svg"
                                            title="Wind icon"
                                            className="fill-primary"
                                            style={{
                                                transform: `rotate(${hour.windDirection}deg)`,
                                            }}
                                        />
                                    </div>
                                    <p className="ml-1 text-primary">
                                        {hour.windSpeedKmh}
                                        <span className="ml-1 text-sm">{Measurements.SPEED}</span>
                                    </p>
                                </div>
                                <p className="text-primary">
                                    {hour.precipitation.value}
                                    <span className="ml-1 text-sm">{hour.precipitation.unit}</span>
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            )}
            {!selectedDay && (
                <p className="text-sm text-primary">
                    {i18n.getFixedT(selectedLanguage, "stationModal")("forecastNotAvailable")}
                </p>
            )}
        </div>
    );
}
