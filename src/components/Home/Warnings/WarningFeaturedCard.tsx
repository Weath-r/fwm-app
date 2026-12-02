"use client";
import Link from "next/link";
import { ChevronRightIcon } from "@heroicons/react/20/solid";
import { useT } from "@/i18n/client";
import type { HomepageWarningItem } from "@/components/Home/Warnings/helpers/buildHomepageWarnings";
import { formatWindow } from "@/components/Home/Warnings/helpers/formatWarningTimes";
import {
    LevelDot,
    StatusTag,
    WarningTile,
    levelTint,
} from "@/components/Home/Warnings/WarningBadges";

type WarningFeaturedCardProps = {
    item: HomepageWarningItem;
    href: string;
    isWide: boolean;
};

const WIDE_GRID =
    "md:grid md:grid-cols-[56px_minmax(0,1fr)_auto] md:gap-x-5 md:gap-y-1 md:px-6 md:py-5 " +
    "md:[grid-template-areas:'tile_region_footer''tile_title_footer''tile_excerpt_footer']";

export default function WarningFeaturedCard({ item, href, isWide }: WarningFeaturedCardProps) {
    const { t } = useT("homepage");
    const statusLabel = t(item.isActive ? "warnings.active" : "warnings.upcoming");

    return (
        <Link
            href={href}
            className={`flex h-full flex-col gap-2.5 rounded-lg p-4 text-primary ${
                item.isActive ? "" : "bg-secondary/60"
            } ${isWide ? WIDE_GRID : ""}`}
            style={{ backgroundColor: item.isActive ? levelTint(item.level.color) : undefined }}
        >
            <span className="text-[13px] font-semibold text-primary/75 md:[grid-area:region]">
                {item.regions.join(", ")}
            </span>
            <span className="flex items-center gap-3 md:[grid-area:title]">
                <span className={isWide ? "md:hidden" : ""}>
                    <WarningTile
                        asset={item.hazard.asset}
                        label={item.hazard.label}
                        color={item.level.color}
                        levelId={item.level.id}
                        isActive={item.isActive}
                        size="lg"
                    />
                </span>
                <span
                    className={`flex flex-col gap-0.5 ${isWide ? "md:flex-row md:items-baseline md:gap-3" : ""}`}
                >
                    <span className="text-[17px] font-bold leading-tight md:text-xl">
                        {item.hazard.label}
                    </span>
                    <span className="flex items-center gap-1.5 text-[13px] text-primary/75 md:text-sm">
                        <LevelDot color={item.level.color} />
                        {item.level.label}
                    </span>
                </span>
            </span>
            {isWide && (
                <span className="hidden md:block md:[grid-area:tile] md:self-center">
                    <WarningTile
                        asset={item.hazard.asset}
                        label={item.hazard.label}
                        color={item.level.color}
                        levelId={item.level.id}
                        isActive={item.isActive}
                        size="lg"
                    />
                </span>
            )}
            {item.excerpt && (
                <span className="line-clamp-2 flex-1 text-sm leading-normal md:text-[15px] md:[grid-area:excerpt]">
                    {item.excerpt}
                </span>
            )}
            <span
                className={`flex flex-col gap-2 border-t border-primary/10 pt-2.5 md:[grid-area:footer] ${
                    isWide
                        ? "md:items-end md:justify-center md:border-l md:border-t-0 md:pl-6 md:pt-0"
                        : ""
                }`}
            >
                {item.window ? (
                    <span
                        className={`flex items-center gap-2 ${isWide ? "md:flex-col md:items-end" : ""}`}
                    >
                        <StatusTag isActive={item.isActive} label={statusLabel} />
                        <span
                            className={`text-sm font-semibold ${isWide ? "md:whitespace-nowrap md:text-lg" : ""}`}
                        >
                            {formatWindow(item.window, t)}
                        </span>
                        <ChevronRightIcon
                            aria-hidden="true"
                            className={`ml-auto size-5 text-primary/60 ${isWide ? "md:hidden" : ""}`}
                        />
                    </span>
                ) : (
                    <>
                        <span className="flex">
                            <StatusTag isActive={item.isActive} label={statusLabel} />
                        </span>
                        {item.regionWindows.map((regionWindow) => (
                            <span
                                key={regionWindow.region}
                                className="flex justify-between gap-3 text-sm"
                            >
                                <span>{regionWindow.region}</span>
                                <span className="font-semibold">
                                    {formatWindow(regionWindow, t)}
                                </span>
                            </span>
                        ))}
                    </>
                )}
                {isWide && (
                    <span className="hidden items-center gap-0.5 text-sm text-primary/75 md:flex">
                        {t("warnings.details")}
                        <ChevronRightIcon aria-hidden="true" className="size-4" />
                    </span>
                )}
            </span>
        </Link>
    );
}
