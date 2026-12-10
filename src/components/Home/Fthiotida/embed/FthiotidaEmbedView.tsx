"use client";
import Image from "next/image";
import { useSyncExternalStore } from "react";
import { useT } from "@/i18n/client";
import { useSky } from "@/hooks/useSky";
import { useMotionTier } from "@/hooks/useMotionTier";
import { placeholderAreas } from "@/helpers/fthiotida/sectionModel";
import DayToggle from "../DayToggle";
import FthiotidaHeader from "../FthiotidaHeader";
import type { FthiotidaDay } from "../FthiotidaSectionView";
import ReliefDiorama from "../diorama/ReliefDiorama";
import DormantPanel from "../panel/DormantPanel";
import { useAreaText } from "../useAreaText";
import { useSelectedDay } from "../useSelectedDay";
import { embedLink } from "./embedLinks";
import styles from "../fthiotida.module.css";

type FthiotidaEmbedViewProps = {
    lng: string;
    today: FthiotidaDay | null;
    tomorrow: FthiotidaDay | null;
};

const subscribeToNothing = () => () => {};
const readPartner = () => new URLSearchParams(window.location.search).get("partner");

export default function FthiotidaEmbedView({ lng, today, tomorrow }: FthiotidaEmbedViewProps) {
    const { t } = useT("fthiotida");
    const sky = useSky();
    const { daypart } = sky;
    const { ref, tier, paused } = useMotionTier<HTMLElement>();
    const { dayKind, current, setSelectedDay } = useSelectedDay(today, tomorrow);
    const { areaName, areaLabel } = useAreaText();
    const partner = useSyncExternalStore(subscribeToNothing, readPartner, () => null);
    const dormant = current === null;
    const areas = current?.model.areas ?? [];
    const homeHref = embedLink(`/${lng}`, partner);

    return (
        <section
            ref={ref}
            aria-labelledby="fthiotida-title"
            className={styles.section}
            data-tier={tier}
            data-paused={paused}
            data-daypart={daypart}
            data-dormant={dormant}
        >
            <FthiotidaHeader
                eyebrow={
                    current
                        ? `${t(`eyebrow.${dayKind}`)} - ${current.dateLabel}`
                        : t("dormant.eyebrow")
                }
                title={t("title")}
                creditPrefix={t("creditPrefix")}
                automatedCredit={
                    current?.source === "iconEu"
                        ? {
                              prefix: t("automatedCredit.prefix"),
                              source: t("automatedCredit.source"),
                          }
                        : undefined
                }
                titleId="fthiotida-title"
                actions={
                    !dormant && (
                        <DayToggle
                            selected={dayKind}
                            available={{ today: today !== null, tomorrow: tomorrow !== null }}
                            onChange={setSelectedDay}
                        />
                    )
                }
            />
            <a
                href={homeHref}
                target="_blank"
                rel="noreferrer"
                aria-label={t("embed.mapLink")}
                className={`${styles.body} ${styles.embedMap}`}
            >
                <ReliefDiorama
                    areas={areas}
                    winds={current?.model.winds ?? []}
                    snowCaps={current?.model.snowCaps ?? []}
                    placeholders={dormant ? placeholderAreas() : undefined}
                    daypart={daypart}
                    sky={sky}
                    areaName={areaName}
                    areaLabel={areaLabel}
                />
            </a>
            {dormant ? (
                <div className={styles.mobilePanel}>
                    <DormantPanel
                        lng={lng}
                        externalHref={embedLink(`/${lng}/weather-map`, partner)}
                    />
                </div>
            ) : (
                <ul className="sr-only">
                    {areas.map((area) => (
                        <li key={area.key}>{areaLabel(area)}</li>
                    ))}
                </ul>
            )}
            <footer className={styles.footer}>
                <a href={homeHref} target="_blank" rel="noreferrer" className={styles.footerLink}>
                    <Image
                        src="/assets/metadata/favicon.svg"
                        alt=""
                        width={24}
                        height={24}
                        unoptimized
                    />
                    {t("embed.attribution")}
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                </a>
            </footer>
        </section>
    );
}
