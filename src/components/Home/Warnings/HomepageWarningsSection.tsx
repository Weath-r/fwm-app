import { DataService } from "@/services/DataService";
import { WeatherWarnings } from "@/types";
import { localiseWarning } from "@/helpers/warnings/activeWarnings";
import HomepageWarningsSectionView from "@/components/Home/Warnings/HomepageWarningsSectionView";
import { buildHomepageWarnings } from "@/components/Home/Warnings/helpers/buildHomepageWarnings";

type HomepageWarningsSectionProps = {
    lng: string;
};

export default async function HomepageWarningsSection({ lng }: HomepageWarningsSectionProps) {
    const dataService = new DataService();
    const warnings = await dataService
        .fetchUnexpiredWarnings()
        .then((data) => data.map((warning) => localiseWarning(warning, lng)))
        .catch(() => [] as WeatherWarnings[]);

    const model = buildHomepageWarnings(warnings, new Date(), lng);

    return <HomepageWarningsSectionView lng={lng} model={model} />;
}
