import type { Metadata } from "next";
import configuration from "@/app/appConfig";
import elCopy from "@/i18n/locales/el/fthiotida.json";
import enCopy from "@/i18n/locales/en/fthiotida.json";
import { getConfiguration } from "@/services/getConfiguration";
import { isFthiotidaEmbedEnabled } from "@/helpers/fthiotida/featureFlag";
import { loadFthiotidaDays } from "@/components/Home/Fthiotida/loadFthiotidaDays";
import FthiotidaEmbedView from "@/components/Home/Fthiotida/embed/FthiotidaEmbedView";

export const revalidate = 600;

type FthiotidaEmbedPageProps = {
    params: Promise<{ lng: string }>;
};

export async function generateMetadata({ params }: FthiotidaEmbedPageProps): Promise<Metadata> {
    const { lng } = await params;
    const { title } = lng === "en" ? enCopy : elCopy;
    return {
        title: `${title} | ${configuration.metadata.site_name}`,
        robots: { index: false, follow: true },
        alternates: { canonical: `${configuration.metadata.site_url}/${lng}` },
    };
}

export default async function FthiotidaEmbedPage({ params }: FthiotidaEmbedPageProps) {
    const { lng } = await params;
    const featureFlags = await getConfiguration();
    if (!isFthiotidaEmbedEnabled(featureFlags)) {
        return null;
    }
    const { today, tomorrow } = await loadFthiotidaDays(lng);
    return <FthiotidaEmbedView lng={lng} today={today} tomorrow={tomorrow} />;
}
