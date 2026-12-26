import { CurrentWeatherShareableCard } from "@/components/ShareableCards/CurrentWeatherShareableCard";
import { StationUnavailableShareableCard } from "@/components/ShareableCards/StationUnavailableShareableCard";
import { getStationReading } from "@/services/getStationConditions";
import { getT } from "@/i18n";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type Props = {
    params: Promise<{ id: string; lng: string }>;
};

export default async function Image({ params }: Props) {
    const { id, lng } = await params;

    const { i18n } = await getT("shareableCards", { keyPrefix: "currentWeather" });
    i18n.changeLanguage(lng);

    const reading = await getStationReading(lng, +id);

    if (!reading) {
        return StationUnavailableShareableCard(lng);
    }

    return CurrentWeatherShareableCard({
        stationName: reading.name,
        weatherDescription: reading.conditionText,
        temperature: reading.temperature,
        humidity: reading.humidity,
        precipitation: reading.rainMm ?? 0,
        windSpeed: reading.windSpeedKmh,
        weatherIcon: reading.conditionIcon,
    });
}
