"use client";
import { InformationCircleIcon } from "@heroicons/react/24/outline";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/Common/CommonPopover";
import SvgInline from "@/components/Common/SvgInline";
import { useT } from "@/i18n/client";
import type { FrostNight } from "@/types";

type FrostForecastProps = {
    nights: FrostNight[];
    variant?: "page" | "modal";
};

const COLORS: Record<FrostNight["kind"], string> = {
    ground: "bg-[#E3F0F8] text-primary",
    possible: "bg-[#E3F0F8] text-primary",
    frost: "bg-[#B5D9EE] text-[#1C2C37]",
    strong: "bg-[#1F6FA8] text-white",
    veryStrong: "bg-[#0F3557] text-white",
};

const SOURCE_URLS = {
    fao: "https://www.fao.org/4/y7223e/y7223e0a.htm",
    civilProtection:
        "https://civilprotection.gov.gr/sites/default/files/2025-01/%CE%A7%CE%99%CE%9F%CE%9D%CE%9F%CE%A0%CE%A4%CE%A9%CE%A3%CE%95%CE%99%CE%A3_%CE%A0%CE%91%CE%93%CE%95%CE%A4%CE%9F%CE%A3_15_2_2022.pdf",
    plants: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9144808/",
};

const SOURCES: Record<FrostNight["kind"], (keyof typeof SOURCE_URLS)[]> = {
    ground: ["fao"],
    possible: ["fao"],
    frost: ["fao"],
    strong: ["fao", "civilProtection", "plants"],
    veryStrong: ["civilProtection", "plants"],
};

export function FrostForecast({ nights, variant = "page" }: Readonly<FrostForecastProps>) {
    const { t } = useT("frost");
    const [night, nextNight] = nights;

    if (!night) {
        return null;
    }

    return (
        <div className={`mt-3 ${variant === "page" ? "mx-4" : "mx-3"}`}>
            <Popover>
                <PopoverTrigger
                    className={`flex w-full items-start gap-3 rounded-[14px] px-4 py-3.5 text-left ${COLORS[night.kind]}`}
                >
                    <span className="size-6 shrink-0" aria-hidden>
                        <SvgInline path="/weather_icons/v2/snowflake.svg" />
                    </span>
                    <span className="flex flex-1 flex-wrap items-center justify-between gap-x-8 gap-y-2 text-sm">
                        <span>
                            <span className="block text-base font-bold">
                                {t(`kind.${night.kind}`)} {t(`when.${night.when}`, night)}
                            </span>
                            {night.when === "ongoing"
                                ? t("until", night)
                                : `${night.from} - ${night.to}`}
                        </span>
                        {nextNight && (
                            <span>
                                {t("when.later", nextNight)}:{" "}
                                {t(`kind.${nextNight.kind}`).toLowerCase()}
                            </span>
                        )}
                    </span>
                    <InformationCircleIcon className="size-5 shrink-0 self-center" aria-hidden />
                </PopoverTrigger>
                <PopoverContent
                    sideOffset={8}
                    collisionPadding={16}
                    className="PopoverContent z-20 w-[var(--radix-popover-trigger-width)] max-w-md rounded-xl bg-white px-4 py-3.5 text-[15px] text-primary shadow-lg"
                >
                    {t(`explanation.${night.kind}`)}
                    <div className="mt-2 flex flex-wrap gap-x-3 text-xs">
                        <span className="-mr-2">
                            {t("sources.title", { count: SOURCES[night.kind].length })}
                        </span>
                        {SOURCES[night.kind].map((source) => (
                            <a
                                key={source}
                                href={SOURCE_URLS[source]}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#1F6FA8]"
                            >
                                {t(`sources.${source}`)}
                            </a>
                        ))}
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}
