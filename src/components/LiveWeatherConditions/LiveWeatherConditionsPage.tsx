"use client";
import { StationConditions } from "@/types";
import { StationModalHeading } from "@/components/LiveWeatherConditions/components/StationModalHeading";
import { StationModalBody } from "@/components/LiveWeatherConditions/components/StationModalBody";
import { FrostForecast } from "@/components/LiveWeatherConditions/components/FrostForecast";
import { StationWeatherForecastDetails } from "./StationWeatherForecastDetails";
import StationLink from "@/components/Common/StationLink";

import { useConfigurationStore } from "@/stores/configurationStore";
import { useT } from "@/i18n/client";

type StationPageProps = {
    params: {
        id: string;
        name: string;
        lng: string;
    };
    conditions: StationConditions;
    variant?: "page" | "modal";
};

export default function LiveWeatherConditionsPage({
    conditions,
    params,
    variant = "page",
}: StationPageProps) {
    const { featureFlags } = useConfigurationStore();
    const isFullStationPageEnabled = featureFlags?.standalone_station?.moreDetailsModalUrl;
    const { i18n } = useT("stationModal");
    const selectedLanguage = i18n.language;
    const isPage = variant === "page";
    const { reading } = conditions;

    return (
        <div className={`relative flex flex-col ${isPage ? "h-full" : ""}`}>
            <StationModalHeading conditions={conditions} variant={variant} language={params.lng} />
            <StationModalBody reading={reading} variant={variant} />
            <FrostForecast nights={conditions.frostNights} variant={variant} />
            <StationWeatherForecastDetails
                forecast={conditions.forecast}
                station={reading.name}
                variant={variant}
            />
            {isFullStationPageEnabled && (
                <div className="flex justify-center px-4 pb-6 pt-1">
                    <StationLink
                        stationId={reading.stationId}
                        urlSegment={reading.urlSegment}
                        pageName="station"
                        lang={selectedLanguage}
                        className="text-sm font-bold uppercase text-primary"
                    >
                        {i18n.getFixedT(selectedLanguage, "stationModal")("moreDetails")}
                    </StationLink>
                </div>
            )}
        </div>
    );
}
