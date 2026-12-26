import CityWeatherCard, {
    type CityWeatherCardProps,
} from "@/components/Home/MajorCities/CityWeatherCard";
import { withFallback } from "@/helpers/general/withFallback";
import { fetchStationForecast } from "@/services/forecasts";
import { fetchEnvironment } from "@/services/stations";
import { getLatestReadings } from "@/services/getLatestReadings";
import { buildForecastSlots } from "@/helpers/stationForecast";
import { toStationReading } from "@/helpers/stationReading";
import { resolveEnvironmentalConditions } from "@/helpers/weatherCalculations";
import { assetUrl } from "@/helpers/assetsHandling";
import {
    WeatherDataResponse,
    ForecastStructure,
    StationEnvironmentalConditions,
    StationReading,
} from "@/types";

type MajorCitiesSectionProps = {
    stationIds: number[];
    lng: string;
    heading: string;
    subheading: string;
};

type BuildCityCardProps = {
    reading: StationReading;
    forecast: ForecastStructure | null;
    environmentalConditions: StationEnvironmentalConditions;
    lng: string;
};

function buildCityCard({
    reading,
    forecast,
    environmentalConditions,
    lng,
}: BuildCityCardProps): CityWeatherCardProps {
    return {
        city: reading.name,
        imageSrc: assetUrl(reading.headerImageId ?? ""),
        currentAssetId: reading.conditionIcon,
        currentDescription: reading.conditionText,
        currentTemp: Math.round(reading.temperature),
        windBeaufort: reading.windBeaufort,
        rainMm: reading.rainMm,
        forecast: buildForecastSlots(forecast, new Date()),
        href: `/${lng}/station/${reading.stationId}/${reading.urlSegment}`,
        environmentalConditions,
    };
}

export default async function MajorCitiesSection({
    stationIds,
    lng,
    heading,
    subheading,
}: MajorCitiesSectionProps) {
    const [latestReadings, forecasts] = await Promise.all([
        getLatestReadings().catch(() => [] as WeatherDataResponse[]),
        Promise.all(
            stationIds.map((stationId) =>
                withFallback(
                    fetchStationForecast(stationId),
                    null,
                    `Forecast for station ${stationId}`
                )
            )
        ),
    ]);

    const cityReadings = stationIds.map((stationId) => {
        const record = latestReadings.find(
            (candidate) => candidate.weather_station_id.id === stationId
        );
        return record ? toStationReading(record, lng) : null;
    });

    // Environmental data is supplementary: a failure degrades that card's
    // readings to null instead of dropping the card or breaking the section.
    const environmentalDataResults = await Promise.all(
        cityReadings.map((reading, index) => {
            const clusterId = reading?.clusterId;
            if (clusterId === undefined || clusterId === null) {
                return Promise.resolve(null);
            }
            return withFallback(
                fetchEnvironment(clusterId),
                null,
                `Environmental data for station ${stationIds[index]}`
            );
        })
    );

    const cityCards = cityReadings
        .map((reading, index) =>
            reading
                ? buildCityCard({
                      reading,
                      forecast: forecasts[index],
                      environmentalConditions: resolveEnvironmentalConditions(
                          environmentalDataResults[index]
                      ),
                      lng,
                  })
                : null
        )
        .filter((card): card is CityWeatherCardProps => card !== null);

    if (cityCards.length === 0) return null;

    return (
        <section className="bg-white rounded-lg w-full p-4">
            <h2 className="text-primary font-bold text-lg mb-1">{heading}</h2>
            <p className="text-primary/70 text-sm mb-4">{subheading}</p>
            <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                {cityCards.map((cardProps) => (
                    <div key={cardProps.city} className="snap-start shrink-0 w-72">
                        <CityWeatherCard {...cardProps} />
                    </div>
                ))}
            </div>
        </section>
    );
}
