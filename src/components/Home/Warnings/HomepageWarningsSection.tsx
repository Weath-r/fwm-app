import { DataService } from "@/services/DataService";
import { WeatherWarnings } from "@/types";
import { translatedContent } from "@/utils/transformTranslations";
import HomepageWarningsSectionView from "@/components/Home/Warnings/HomepageWarningsSectionView";
import { buildHomepageWarnings } from "@/components/Home/Warnings/helpers/buildHomepageWarnings";

type HomepageWarningsSectionProps = {
    lng: string;
};

function normalizeWarnings(warnings: WeatherWarnings[], language: string): WeatherWarnings[] {
    return warnings.map((warning) => {
        const [hazard] = translatedContent({
            data: [warning.hazard_id],
            selectedLanguage: language,
        });
        const [level] = translatedContent({ data: [warning.level_id], selectedLanguage: language });
        const [location] = translatedContent({
            data: [warning.warning_location_id],
            selectedLanguage: language,
        });
        return {
            ...warning,
            hazard_id: { ...warning.hazard_id, asset: hazard.asset || "", label: hazard.label },
            level_id: {
                ...warning.level_id,
                color: level.color || "",
                label: level.label,
                id: level.id ?? warning.level_id.id,
            },
            warning_location_id: { ...warning.warning_location_id, label: location.label },
        };
    });
}

export default async function HomepageWarningsSection({ lng }: HomepageWarningsSectionProps) {
    const dataService = new DataService();
    const warnings = await dataService
        .fetchWeatherWarningsByCreatedDate("")
        .then((data) => normalizeWarnings(data, lng))
        .catch(() => [] as WeatherWarnings[]);

    const model = buildHomepageWarnings(warnings, new Date(), lng);

    return <HomepageWarningsSectionView lng={lng} model={model} />;
}
