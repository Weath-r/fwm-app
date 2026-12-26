import BaseWeatherIcon from "@/components/BaseComponents/BaseWeatherIcon";
import CommonButton from "@/components/Common/CommonButton";
import SvgInline from "@/components/Common/SvgInline";
import { Measurements, WeatherConditions, StationReading } from "@/types";
import { HeartIcon } from "@heroicons/react/24/solid";
import { ColumnDef, createColumnHelper, SortingFn } from "@tanstack/react-table";
import { NO_VALUE } from "@/constants/display";
import { fullDateWithTime } from "../../../utils/dateTimeUtils";
import StationLink from "@/components/Common/StationLink";

export type StationColumn = ColumnDef<StationReading, any>;

// Sorting Fns
const sortStatusFn: SortingFn<StationReading> = (rowA, rowB) => {
    return rowA.original.name.localeCompare(rowB.original.name);
};
const sortTemperatureFn: SortingFn<StationReading> = (rowA, rowB) => {
    return rowA.original.temperature - rowB.original.temperature;
};

// Columns initialisation
const columnHelper = createColumnHelper<StationReading>();
export const getColumns = (
    title: string,
    handleFavouriteButton: (stationId: number) => void,
    isStationFavourite: (stationId: number) => boolean,
    i18n: any,
    i18nConditions: any,
    selectedLanguage: string
): StationColumn[] => {
    return [
        columnHelper.accessor((row) => row.name, {
            id: "stationName",
            cell: (info) => {
                const { stationId, name, urlSegment, prefecture } = info.row.original;
                return (
                    <StationLink
                        stationId={stationId}
                        urlSegment={urlSegment}
                        pageName="station"
                        className="whitespace-nowrap pr-6 font-bold text-primary"
                        lang={selectedLanguage}
                    >
                        {name}
                        <span className="block font-normal text-primary opacity-30">
                            {prefecture.name}
                        </span>
                    </StationLink>
                );
            },
            header: () => (
                <span>
                    {i18n.getFixedT(selectedLanguage, "common")("StationsTable.stationName")}
                </span>
            ),
            sortingFn: sortStatusFn,
        }),
        columnHelper.accessor((row) => row.conditionIcon, {
            id: "stationWeatherIcon",
            cell: (info) => {
                return (
                    <div className="w-10">
                        <BaseWeatherIcon
                            assetId={info.getValue()}
                            weatherDescriptionText="icon"
                        ></BaseWeatherIcon>
                    </div>
                );
            },
            header: () => (
                <span>
                    {i18n.getFixedT(selectedLanguage, "common")("StationsTable.stationWeatherIcon")}
                </span>
            ),
        }),
        columnHelper.accessor((row) => row.temperature, {
            id: "stationTemp",
            cell: (info) => {
                const { temperature, temperatureChange } = info.row.original;
                const isRising = (temperatureChange ?? 0) > 0;
                const trendArrow = temperatureChange !== undefined && temperatureChange !== 0 && (
                    <SvgInline
                        path={isRising ? "/icons/arrow-up.svg" : "/icons/arrow-down.svg"}
                        title={`${temperatureChange}${Measurements.CELCIUS} in last 30 mins`}
                        className={`w-2 ${isRising ? "fill-success" : "fill-danger"}`}
                    ></SvgInline>
                );
                return (
                    <p className="flex items-center gap-1">
                        {temperature}
                        {trendArrow}
                    </p>
                );
            },
            header: () => (
                <p>
                    {i18nConditions.getFixedT(
                        selectedLanguage,
                        "weather_conditions"
                    )(WeatherConditions.TEMP.toLowerCase())}
                    <span className="ml-1 text-xs">({Measurements.CELCIUS})</span>
                </p>
            ),
            sortingFn: sortTemperatureFn,
        }),
        columnHelper.accessor((row) => row.humidity, {
            id: "stationHum",
            cell: (info) => <span>{info.getValue() ?? NO_VALUE}</span>,
            header: () => (
                <p>
                    {i18nConditions.getFixedT(
                        selectedLanguage,
                        "weather_conditions"
                    )(WeatherConditions.HUMIDITY.toLowerCase())}
                    <span className="ml-1 text-xs">({Measurements.PERCENTAGE})</span>
                </p>
            ),
        }),
        columnHelper.accessor((row) => row.rainMm, {
            id: "stationPerc",
            cell: (info) => <span>{info.getValue() ?? NO_VALUE}</span>,
            header: () => (
                <p>
                    {i18nConditions.getFixedT(
                        selectedLanguage,
                        "weather_conditions"
                    )(WeatherConditions.RAIN.toLowerCase())}
                    <span className="ml-1 text-xs">({Measurements.MILLIMETER})</span>
                </p>
            ),
        }),
        columnHelper.accessor((row) => row.windSpeedKmh, {
            id: "stationWindSpd",
            cell: (info) => <span>{info.getValue() ?? NO_VALUE}</span>,
            header: () => (
                <p>
                    {i18nConditions.getFixedT(
                        selectedLanguage,
                        "weather_conditions"
                    )(WeatherConditions.WIND.toLowerCase())}
                    <span className="ml-1 text-xs">({Measurements.SPEED})</span>
                </p>
            ),
        }),
        columnHelper.accessor((row) => row.windDirection, {
            id: "stationWindDir",
            cell: (info) => {
                return (
                    <div className="h-4 w-6">
                        <SvgInline
                            path="/weather_icons/wind.svg"
                            title="Wind icon"
                            className="fill-primary"
                            style={{
                                transform: `rotate(${info.getValue()}deg)`,
                            }}
                        />
                    </div>
                );
            },
            header: () => (
                <p>
                    {i18nConditions.getFixedT(
                        selectedLanguage,
                        "weather_conditions"
                    )(WeatherConditions.WINDDIR.toLowerCase())}
                </p>
            ),
        }),
        columnHelper.accessor((row) => row.recordedAt, {
            id: "stationUpdate",
            cell: (info) => {
                return <span>{fullDateWithTime(info.getValue())}</span>;
            },
            header: () => (
                <p>{i18n.getFixedT(selectedLanguage, "common")("StationsTable.lastUpdate")}</p>
            ),
            enableSorting: false,
        }),
        columnHelper.accessor((row) => row.stationId, {
            id: "stationFavourite",
            cell: (info) => {
                return (
                    <div>
                        <CommonButton
                            handleClick={() => handleFavouriteButton(info.getValue())}
                            color={isStationFavourite(info.getValue()) ? "primary" : "secondary"}
                        >
                            <HeartIcon className="size-8 p-1" />
                        </CommonButton>
                    </div>
                );
            },
            header: () => (
                <span>{i18n.getFixedT(selectedLanguage, "common")("StationsTable.favourite")}</span>
            ),
            enableSorting: false,
        }),
    ];
};
