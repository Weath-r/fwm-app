import CityWeatherCard, {
    type CityWeatherCardProps,
} from "@/components/Home/MajorCities/CityWeatherCard";
import { DataService } from "@/services/DataService";
import { getLatestReadings } from "@/services/getLatestReadings";
import { buildForecastSlots } from "@/helpers/stationForecast";
import { toStationReading } from "@/helpers/stationReading";
import { resolveEnvironmentalConditions } from "@/helpers/weatherCalculations";
import { assetUrl } from "@/helpers/assetsHandling";
import {
    WeatherDataResponse,
    WeatherForecastResponse,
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
    forecastRecord: WeatherForecastResponse | undefined;
    environmentalConditions: StationEnvironmentalConditions;
    lng: string;
};

function buildCityCard({
    reading,
    forecastRecord,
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
        forecast: buildForecastSlots(forecastRecord?.full_forecast, new Date()),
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
    const dataService = new DataService();

    const [latestReadings, forecastResults] = await Promise.all([
        getLatestReadings().catch(() => [] as WeatherDataResponse[]),
        Promise.all(
            stationIds.map((stationId) =>
                dataService.fetchForecastByStation(stationId).catch(() => [])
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
            return dataService.fetchEnvironmentalDataByStation(clusterId).catch((error) => {
                console.error(
                    `Environmental data unavailable for station ${stationIds[index]} (cluster ${clusterId}):`,
                    error
                );
                return null;
            });
        })
    );

    const cityCards = cityReadings
        .map((reading, index) =>
            reading
                ? buildCityCard({
                      reading,
                      forecastRecord: forecastResults[index][0],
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
