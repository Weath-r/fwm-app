import { useState, useEffect, useMemo } from "react";
import { DataService } from "@/services/DataService";
import { useT } from "@/i18n/client";
import { WeatherWarnings } from "@/types";
import WarningsTableData from "./components/WarningsTableData";
import { ArrowRightIcon, ArrowLeftIcon } from "@heroicons/react/24/solid";
import { localiseWarning } from "@/helpers/warnings/activeWarnings";

export default function StationsPage() {
    const dataService = new DataService();
    const [untranslatedWarnings, setUntranslatedWarnings] = useState<WeatherWarnings[]>([]);
    const [activePage, setActivePage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(0);

    const { i18n } = useT("warnings");
    const selectedLanguage = i18n.language;

    const getWarningsData = async () => {
        await dataService
            .fetchAllWeatherWarnings(activePage)
            .then((response) => {
                setTotalPages(response.totalPages);

                setUntranslatedWarnings(response.warnings);
            })
            .catch((error) => {
                // TO-DO handle error properly
                console.log(error);
                setUntranslatedWarnings([]);
            });
    };

    useEffect(() => {
        getWarningsData();
    }, [activePage]);

    const weatherWarningsTabelData = useMemo(
        () => untranslatedWarnings.map((warning) => localiseWarning(warning, selectedLanguage)),
        [untranslatedWarnings, selectedLanguage]
    );

    const handleNextPageBtn = () => {
        setActivePage(activePage + 1);
    };
    const handlePrevPageBtn = () => {
        setActivePage(activePage - 1);
    };

    return (
        <div className="mx-4 mt-4 md:container md:mx-auto">
            <h2 className="mb-4 text-2xl text-primary">
                {i18n.getFixedT(selectedLanguage, "warnings")("warningsPageTitle")}
                <small className="block text-sm text-primary opacity-60">
                    {i18n.getFixedT(selectedLanguage, "warnings")("untilToday")}
                </small>
            </h2>
            <div className="my-4 w-full overflow-x-scroll rounded-xl bg-white p-4 drop-shadow-md md:overflow-x-auto">
                <WarningsTableData 
                    data={weatherWarningsTabelData}
                    i18n={i18n}
                ></WarningsTableData>
                <div className="my-4 flex items-center justify-center gap-3">
                    {activePage > 1 && 
                        <button 
                            className="rounded bg-primary p-1 text-white"
                            onClick={handlePrevPageBtn}
                        >
                            <ArrowLeftIcon className="size-4"></ArrowLeftIcon>
                        </button>}
                    { totalPages > 1 && <p className="text-primary">
                        {i18n.getFixedT(selectedLanguage, "common")("page")} {activePage}
                    </p>}
                    {activePage !== totalPages && 
                        <button 
                            className="rounded bg-primary p-1 text-white"
                            onClick={handleNextPageBtn}
                        >
                            <ArrowRightIcon className="size-4"></ArrowRightIcon>
                        </button>}
                </div>
            </div>
        </div>
    );
}