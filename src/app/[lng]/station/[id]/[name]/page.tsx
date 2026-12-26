import StationPage from "@/components/StationPage/StationPage";
import { getCachedStationPageData } from "@/components/StationPage/helpers/fetchStationPageData";
import { permanentRedirect } from "next/navigation";
import {
    isCanonicalStationUrlSegment,
    stationNameFromUrlSegment,
    stationUrlSegment,
} from "@/helpers/stationUrlSegment";
import { getT } from "@/i18n";
import StationStructuredData from "@/components/Seo/StationStructuredData";
import StationUnavailable from "@/components/StationUnavailable/StationUnavailable";
import configuration from "@/app/appConfig";

type StationPageProps = {
    params: Promise<{
        id: string;
        name: string;
        lng: string;
    }>;
};

export async function generateMetadata(props: StationPageProps) {
    const params = await props.params;
    const { t, i18n } = await getT("pages");
    const stationPageData = await getCachedStationPageData(params.lng, +params.id);
    const station = stationPageData?.conditions.station;
    const stationName = station?.name ?? stationNameFromUrlSegment(params.name);
    const urlSegment = station ? stationUrlSegment(station) : params.name;

    const keywords_en = [
        `${stationName} weather`,
        `${stationName} weather station`,
        `${stationName} weather history`,
        `historical weather data ${stationName}`,
        `weather graphs ${stationName}`,
        `weather measurements ${stationName}`,
        "personal weather station",
        "historical weather Greece",
    ];
    const keywords_el = [
        `${stationName} καιρός`,
        `${stationName} μετεωρολογικός σταθμός`,
        `ιστορικά δεδομένα καιρού ${stationName}`,
        `γραφήματα καιρού ${stationName}`,
        `μετρήσεις καιρού ${stationName}`,
        "ιστορικά μετεωρολογικά δεδομένα",
        "προσωπικός μετεωρολογικός σταθμός",
    ];

    return {
        title: t("stationIndividual.title", { station: stationName }),
        description: t("stationIndividual.description", { station: stationName }),
        keywords: i18n.language === "en" ? keywords_en : keywords_el,
        alternates: {
            canonical: `/${params.lng}/station/${params.id}/${urlSegment}`,
            languages: {
                en: `/en/station/${params.id}/${urlSegment}`,
                el: `/el/station/${params.id}/${urlSegment}`,
                "x-default": `/en/station/${params.id}/${urlSegment}`,
            },
        },
        openGraph: {
            title: t("stationIndividual.title", { station: stationName }),
            description: t("stationIndividual.description", { station: stationName }),
            url: `${configuration.metadata.site_url}/${params.lng}/station/${params.id}/${urlSegment}`,
            siteName: configuration.metadata.site_name,
            locale: i18n.language,
            type: "website",
        },
        twitter: {
            card: "summary_large_image",
            title: t("stationIndividual.title", { station: stationName }),
            description: t("stationIndividual.description", { station: stationName }),
        },
        ...(!stationPageData && { robots: { index: false, follow: false } }),
    };
}

export default async function StationPageView(props: StationPageProps) {
    const params = await props.params;
    const { lng, id, name } = params;

    const stationPageData = await getCachedStationPageData(lng, +id);

    if (!stationPageData) {
        const { t } = await getT("stationUnavailable");
        return <StationUnavailable lng={lng} t={t} variant="page" />;
    }

    const { station } = stationPageData.conditions;
    const canonicalUrlSegment = stationUrlSegment(station);
    if (!isCanonicalStationUrlSegment(name, station)) {
        permanentRedirect(`/${lng}/station/${id}/${canonicalUrlSegment}`);
    }

    return (
        <>
            <StationStructuredData
                stationId={+id}
                stationName={station.name}
                lng={lng}
                routeSegment="station"
                nameSegment={canonicalUrlSegment}
            />
            <StationPage {...stationPageData} />
        </>
    );
}
