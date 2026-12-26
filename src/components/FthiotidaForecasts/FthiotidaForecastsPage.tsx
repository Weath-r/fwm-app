import { useEffect, useState } from "react";
import { fetchFthiotidaForecasts } from "@/services/forecasts";
import { FthiotidaForecast, FthiotidaForecastDates } from "@/types";
import dayjs from "@/utils/dateTimeUtils";
import { dateValueOf, isTheSame } from "@/utils/dateManipulation";
import { useT } from "@/i18n/client";

import CalendarSection from "./components/CalendarSection";
import NoForecastSection from "./components/NoForecastSection";
import LoadingForecastData from "./components/LoadingForecastData";
import FthiotidaForecastsSection from "./components/FthiotidaForecastsSection";

export default function FthiotidaForecastPage() {
    const [forecasts, setForecasts] = useState<FthiotidaForecast[]>([]);
    const [forecastDates, setForecastDates] = useState<FthiotidaForecastDates[]>([]);

    const { i18n } = useT("forecasts");
    const selectedLanguage = i18n.language;

    const getFthiotidaForecasts = async () => {
        await fetchFthiotidaForecasts()
            .then((records) => {
                const response = records as unknown as FthiotidaForecast[];
                const forecastDates: FthiotidaForecastDates[] = [];
                response.forEach((forecast: FthiotidaForecast) => {
                    const { dates } = forecast.forecast;
                    forecastDates.push({
                        created: dateValueOf(dayjs(dates.created, "DD-MM-YYYY").toDate()),
                        forecast_date: dateValueOf(
                            dayjs(dates.forecast_date, "DD-MM-YYYY").toDate()
                        ),
                        forecast_end_hour: dateValueOf(
                            dayjs(dates.forecast_end_hour, "DD-MM-YYYY").toDate()
                        ),
                        forecast_start_hour: dateValueOf(
                            dayjs(dates.forecast_start_hour, "DD-MM-YYYY").toDate()
                        ),
                    });
                });
                setForecasts(response);
                setForecastDates(forecastDates);
            })
            .catch((error) => {
                // TO-DO handle error properly
                console.log(error);
                return setForecasts([]);
            });
    };

    const today = dayjs();
    const [selectedDate, setSelectedDate] = useState<number>(dateValueOf(today.toDate()));
    const [selectedForecastIndex, setselectedForecastIndex] = useState<number>(
        forecasts.findLastIndex((forecast) => forecast)
    );
    const [showLoading, setShowLoading] = useState<boolean>(false);

    const handleDateClick = (selectedDate: number): void => {
        setSelectedDate(selectedDate);
        setShowLoading(true);
        if (selectedDate) {
            const indexOfForecast = forecasts.findIndex((forecast) => {
                return isTheSame({
                    firstDate: dateValueOf(
                        dayjs(forecast.forecast.dates.forecast_date, "DD-MM-YYYY").toDate()
                    ),
                    secondDate: selectedDate,
                });
            });
            setselectedForecastIndex(indexOfForecast);
            setTimeout(() => setShowLoading(false), 700);
        }
    };

    useEffect(() => {
        getFthiotidaForecasts();
    }, []);

    return (
        <div className="mx-4 mt-4 md:container md:mx-auto">
            <h2 className="mb-4 text-2xl text-primary">
                {i18n.getFixedT(selectedLanguage, "forecasts")("FthiotidaForecasts.pageTitle")}
                <small className="block text-sm text-primary opacity-60">
                    {i18n.getFixedT(selectedLanguage, "forecasts")("FthiotidaForecasts.untilToday")}
                </small>
            </h2>
            <div className="relative my-4 w-full rounded-xl bg-white drop-shadow-md">
                <div className="rounded-t-lg bg-primary p-4 text-sm font-bold text-white">
                    <p>
                        {i18n.getFixedT(
                            selectedLanguage,
                            "forecasts"
                        )("FthiotidaForecasts.providedBy")}{" "}
                        <a
                            href="https://fthiotida-meteogroup.gr/"
                            target="_blank"
                            className="decoration-dashed"
                            title="Fthiotida Meteogroup - Local forecasts for Fthiotida"
                            rel="noreferrer"
                        >
                            Fthiotida-Meteogroup
                        </a>
                    </p>
                </div>
                <section className="flex flex-col px-4 pb-2">
                    <CalendarSection
                        handleClickfn={handleDateClick}
                        selectedDate={selectedDate}
                        forecastDates={forecastDates}
                    ></CalendarSection>

                    {forecasts[selectedForecastIndex] && !showLoading && (
                        <FthiotidaForecastsSection
                            key={selectedForecastIndex}
                            forecasts={forecasts[selectedForecastIndex].forecast.data}
                            i18n={i18n}
                        />
                    )}
                    {!forecasts[selectedForecastIndex] && !showLoading && (
                        <NoForecastSection i18n={i18n}></NoForecastSection>
                    )}
                    {showLoading && <LoadingForecastData i18n={i18n}></LoadingForecastData>}

                    <div className="my-4 w-full border-t-2 border-primary/10 pt-2">
                        <p className="text-sm text-primary">
                            {i18n.getFixedT(
                                selectedLanguage,
                                "forecasts"
                            )("FthiotidaForecasts.footerNote_1")}{" "}
                            <a
                                href="https://fthiotida-meteogroup.gr/"
                                target="_blank"
                                className="font-bold"
                                rel="noreferrer"
                            >
                                Fthiotida-Meteogroup
                            </a>
                            .{" "}
                            {i18n.getFixedT(
                                selectedLanguage,
                                "forecasts"
                            )("FthiotidaForecasts.footerNote_2")}
                        </p>
                        <p className="mt-2 text-xs text-primary">
                            <span className="font-bold">Disclaimer:</span>{" "}
                            {i18n.getFixedT(
                                selectedLanguage,
                                "forecasts"
                            )("FthiotidaForecasts.disclaimer")}
                        </p>
                    </div>
                </section>
            </div>
        </div>
    );
}
