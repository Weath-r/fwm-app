"use client";
import Link from "next/link";
import { ChevronRightIcon, ShieldCheckIcon } from "@heroicons/react/24/solid";
import { useT } from "@/i18n/client";
import type { HomepageWarningsModel } from "@/components/Home/Warnings/helpers/buildHomepageWarnings";
import { formatLastUpdated } from "@/components/Home/Warnings/helpers/formatWarningTimes";
import WarningFeaturedCard from "@/components/Home/Warnings/WarningFeaturedCard";
import WarningSummaryRows from "@/components/Home/Warnings/WarningSummaryRows";

type HomepageWarningsSectionViewProps = {
    lng: string;
    model: HomepageWarningsModel;
};

export default function HomepageWarningsSectionView({
    lng,
    model,
}: HomepageWarningsSectionViewProps) {
    const { t } = useT("homepage");
    const warningsHref = `/${lng}/warnings`;

    return (
        <section
            aria-labelledby="homepage-warnings-heading"
            className="bg-white rounded-lg p-4 w-full"
        >
            <div className="flex items-center justify-between gap-2 mb-1">
                <h2 id="homepage-warnings-heading" className="text-primary font-bold text-lg">
                    {t("warnings.heading")}
                </h2>
                <Link
                    href={warningsHref}
                    className="flex min-h-11 shrink-0 items-center gap-0.5 text-sm text-primary/75 hover:text-primary transition-colors"
                >
                    {t("warnings.viewAll")}
                    <ChevronRightIcon aria-hidden="true" className="size-4" />
                </Link>
            </div>

            {model.mode === "empty" && (
                <div className="flex items-center gap-3 rounded-lg border border-success/25 bg-success/10 p-4">
                    <ShieldCheckIcon className="size-6 shrink-0 text-success" />
                    <div>
                        <p className="text-sm font-medium text-primary">
                            {t("warnings.noWarnings")}
                        </p>
                        <p className="text-xs text-primary/75">{t("warnings.allClear")}</p>
                    </div>
                </div>
            )}

            {model.mode === "featured" && (
                <ul
                    className={`grid gap-2.5 md:gap-4 ${
                        model.items.length > 1 ? "md:grid-cols-2" : ""
                    }`}
                >
                    {model.items.map((item) => (
                        <li key={item.key}>
                            <WarningFeaturedCard
                                item={item}
                                href={warningsHref}
                                isWide={model.items.length === 1}
                            />
                        </li>
                    ))}
                </ul>
            )}

            {model.mode === "summary" && <WarningSummaryRows model={model} href={warningsHref} />}

            {model.mode !== "empty" && (
                <p className="mt-3 text-xs text-primary/75">
                    {formatLastUpdated(model.lastUpdated, t)}
                </p>
            )}
        </section>
    );
}
