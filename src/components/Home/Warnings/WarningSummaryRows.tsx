"use client";
import Link from "next/link";
import { ClockIcon } from "@heroicons/react/24/outline";
import { useT } from "@/i18n/client";
import type {
    HomepageWarningItem,
    HomepageWarningsModel,
} from "@/components/Home/Warnings/helpers/buildHomepageWarnings";
import {
    formatUntil,
    formatWindow,
    joinRegions,
} from "@/components/Home/Warnings/helpers/formatWarningTimes";
import { LevelDot, WarningTile, levelTint } from "@/components/Home/Warnings/WarningBadges";

type SummaryModel = Extract<HomepageWarningsModel, { mode: "summary" }>;

type WarningSummaryRowsProps = {
    model: SummaryModel;
    href: string;
};

function WarningRow({
    item,
    href,
    showTime,
}: {
    item: HomepageWarningItem;
    href: string;
    showTime: boolean;
}) {
    const { t } = useT("homepage");
    const subtitle = item.window
        ? item.regions.join(", ")
        : item.regionWindows
              .map((regionWindow) => `${regionWindow.region} ${formatWindow(regionWindow, t)}`)
              .join(" - ");

    return (
        <li className="border-t border-secondary md:border-0">
            <Link
                href={href}
                className="flex min-h-16 items-center gap-3 py-2.5 text-primary md:min-h-[72px] md:rounded-lg md:bg-secondary/50 md:px-3.5"
            >
                <WarningTile
                    asset={item.hazard.asset}
                    label={item.hazard.label}
                    color={item.level.color}
                    levelId={item.level.id}
                    isActive={item.isActive}
                    size="md"
                />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[15px] font-semibold leading-tight">
                        {item.hazard.label}
                    </span>
                    <span className="text-[13px] leading-snug text-primary/75">{subtitle}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-0.5">
                    <span className="flex items-center gap-1.5 text-[13px] font-medium">
                        <LevelDot color={item.level.color} />
                        {item.level.label}
                    </span>
                    {showTime && (
                        <span className="min-h-4 text-xs font-semibold">
                            {item.window ? formatWindow(item.window, t) : ""}
                        </span>
                    )}
                </span>
            </Link>
        </li>
    );
}

export default function WarningSummaryRows({ model, href }: WarningSummaryRowsProps) {
    const { t } = useT("homepage");
    const { summary, items, hiddenCount } = model;
    const showRowTimes = summary.commonEnd === null;

    return (
        <div className="flex flex-col gap-3 md:grid md:grid-cols-[340px_minmax(0,1fr)] md:gap-4">
            <div
                className="flex flex-col gap-1.5 self-start rounded-lg p-4 md:gap-3 md:p-5"
                style={{ backgroundColor: levelTint(summary.level.color) }}
            >
                <p className="flex items-center gap-2 text-lg font-bold leading-tight text-primary md:text-xl">
                    <span
                        aria-hidden="true"
                        className="size-2.5 shrink-0 rounded-sm"
                        style={{ backgroundColor: summary.level.color }}
                    />
                    {t("warnings.riskLevel", { level: summary.level.label })}
                </p>
                <p className="text-sm leading-snug text-primary">
                    {t("warnings.hazardsIn", {
                        count: summary.hazardCount,
                        regions: joinRegions(summary.regions, t),
                    })}
                </p>
                {summary.commonEnd && (
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-primary">
                        <ClockIcon aria-hidden="true" className="size-4" />
                        {t("warnings.active")} {formatUntil(summary.commonEnd, t)}
                    </p>
                )}
            </div>

            <div className="flex flex-col gap-2">
                <ul className="flex flex-col md:grid md:grid-cols-2 md:gap-2">
                    {items.map((item) => (
                        <WarningRow
                            key={item.key}
                            item={item}
                            href={href}
                            showTime={showRowTimes}
                        />
                    ))}
                </ul>
                {hiddenCount > 0 && (
                    <Link
                        href={href}
                        className="flex min-h-11 items-center justify-center rounded-lg bg-secondary/50 text-sm font-semibold text-primary"
                    >
                        {t("warnings.more", { count: hiddenCount })}
                    </Link>
                )}
            </div>
        </div>
    );
}
