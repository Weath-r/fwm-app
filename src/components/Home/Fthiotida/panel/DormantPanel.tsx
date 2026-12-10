"use client";
import Link from "next/link";
import { useT } from "@/i18n/client";
import styles from "../fthiotida.module.css";

type DormantPanelProps = {
    lng: string;
    externalHref?: string;
};

export default function DormantPanel({ lng, externalHref }: DormantPanelProps) {
    const { t } = useT("fthiotida");
    return (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            <div className="flex flex-col gap-1">
                <h3 className="m-0 text-xl font-bold leading-tight tracking-tight">
                    {t("dormant.heading")}
                </h3>
                <p className={`${styles.muted} m-0 text-[15px] leading-relaxed`}>
                    {t("dormant.body")}
                </p>
            </div>
            {externalHref ? (
                <a
                    href={externalHref}
                    target="_blank"
                    rel="noreferrer"
                    className={`${styles.pillButton} shrink-0`}
                >
                    {t("dormant.live")}
                </a>
            ) : (
                <Link href={`/${lng}/weather-map`} className={`${styles.pillButton} shrink-0`}>
                    {t("dormant.live")}
                </Link>
            )}
        </div>
    );
}
