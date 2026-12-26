import { Measurements, WeatherStation } from "@/types";
import { NO_VALUE } from "@/constants/display";
import { kmhToBeaufort } from "@/utils/weatherConvertUnits";
import { useT } from "@/i18n/client";
import { MapPinIcon, IdentificationIcon, MapIcon } from "@heroicons/react/24/solid";
import StationTypeLabel from "@/components/Common/General/StationTypeLabel";
import StationPageMapModal from "./StationPageMapModal";

type ExtremeValues = {
    maxValue: number;
    minValue: number;
    meanValue: number;
};

type StationPageInformationProps = {
    extremeTemperatureValues: ExtremeValues | null;
    extremeWindSpeedValues: ExtremeValues | null;
    stationMetadata: WeatherStation;
    rainyDays: number | null;
};

export default function StationPageInformation({
    extremeTemperatureValues,
    extremeWindSpeedValues,
    stationMetadata,
    rainyDays,
}: StationPageInformationProps) {
    const { t } = useT("station");

    return (
        <section>
            <h2 className="mb-2 text-lg font-bold text-primary">{t("information.title")}</h2>
            <div className="flex items-center gap-3 text-primary pb-2 border-b-2 border-secondary">
                <StationPageMapModal
                    coordinates={stationMetadata.location?.coordinates || [0, 0]}
                    modalTitle={stationMetadata.name}
                >
                    <div className="flex items-center gap-1 cursor-pointer">
                        <MapIcon className="size-4 fill-primary"></MapIcon>
                        <p>{stationMetadata.prefecture_id.label}</p>
                    </div>
                </StationPageMapModal>

                <a
                    href={stationMetadata.website_url ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1"
                >
                    <IdentificationIcon className="size-4 fill-primary"></IdentificationIcon>
                    <StationTypeLabel
                        stationTypeLabel={stationMetadata.station_type?.value ?? ""}
                    ></StationTypeLabel>
                </a>
                <div className="flex items-center gap-1">
                    <MapPinIcon className="size-4 fill-primary"></MapPinIcon>
                    <p>
                        {stationMetadata.elevation ?? NO_VALUE} {Measurements.METER}
                    </p>
                </div>
            </div>
            <h3 className="mt-4 mb-2 text-md font-bold text-primary">
                {t("information.subtitle")}
            </h3>
            <section className="flex flex-col gap-2">
                <div className="text-primary">
                    <h4 className="text-sm">{t("information.temperature")}</h4>
                    <p>
                        <span className="font-bold">
                            {extremeTemperatureValues?.maxValue ?? NO_VALUE} {Measurements.CELCIUS}
                        </span>{" "}
                        / {extremeTemperatureValues?.minValue ?? NO_VALUE} {Measurements.CELCIUS}
                    </p>
                </div>
                <div className="text-primary">
                    <h4 className="text-sm">{t("information.meanTemp")}</h4>
                    <p>
                        <span className="font-bold">
                            {extremeTemperatureValues?.meanValue ?? NO_VALUE} {Measurements.CELCIUS}
                        </span>
                    </p>
                </div>
                <div className="text-primary">
                    <h4 className="text-sm">{t("information.rainyDaysTitle")}</h4>
                    <p>
                        <span className="font-bold">{rainyDays ?? NO_VALUE}</span>
                    </p>
                </div>
                <div className="text-primary">
                    <h4 className="text-sm">{t("information.maxWind")}</h4>
                    <p>
                        <span className="font-bold">
                            {extremeWindSpeedValues
                                ? `${extremeWindSpeedValues.maxValue} ${Measurements.SPEED} ~ ${kmhToBeaufort(extremeWindSpeedValues.maxValue)} ${Measurements.BFT}`
                                : NO_VALUE}
                        </span>
                    </p>
                </div>
            </section>
        </section>
    );
}
