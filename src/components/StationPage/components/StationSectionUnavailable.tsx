import { useT } from "@/i18n/client";

export default function StationSectionUnavailable() {
    const { t } = useT("station");

    return <p className="text-sm text-primary">{t("sectionUnavailable")}</p>;
}
