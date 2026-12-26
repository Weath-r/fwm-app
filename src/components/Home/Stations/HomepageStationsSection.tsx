import { getLatestReadings } from "@/services/getLatestReadings";
import { StationReading } from "@/types";
import { toStationReading } from "@/helpers/stationReading";
import HomepageStationsSectionView, {
    type StationCardData,
} from "@/components/Home/Stations/HomepageStationsSectionView";

type HomepageStationsSectionProps = {
    lng: string;
};

function toCardData(reading: StationReading, lng: string): StationCardData {
    return {
        id: reading.stationId,
        translatedName: reading.name,
        prefectureKey: reading.prefecture.key,
        prefectureName: reading.prefecture.name,
        conditionIcon: reading.conditionIcon,
        conditionText: reading.conditionText,
        temperature: Math.round(reading.temperature),
        windBeaufort: reading.windBeaufort,
        rainMm: reading.rainMm ?? 0,
        href: `/${lng}/station/${reading.stationId}/${reading.urlSegment}`,
    };
}

export default async function HomepageStationsSection({ lng }: HomepageStationsSectionProps) {
    const cards = await getLatestReadings()
        .then((data) => data.map((record) => toCardData(toStationReading(record, lng), lng)))
        .catch(() => [] as StationCardData[]);

    if (cards.length === 0) return null;

    return <HomepageStationsSectionView lng={lng} cards={cards} />;
}
