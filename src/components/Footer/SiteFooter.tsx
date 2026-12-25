import Image from "next/image";
import Link from "next/link";
import i18next from "@/i18n/i18next";
import configuration from "@/app/appConfig";
import SvgInline from "@/components/Common/SvgInline";
import ContactDialog from "@/components/Contact/ContactDialog";
import { getContactTranslations } from "@/components/Contact/getContactTranslations";
import FooterLink from "./FooterLink";
import { FOOTER_LINK_CLASS } from "./footerStyles";

type SiteFooterProps = {
    lng: string;
};

type FooterGroup = {
    titleKey: string;
    links: { labelKey: string; href: string }[];
};

const buildFooterGroups = (lng: string): FooterGroup[] => [
    {
        titleKey: "groups.weather",
        links: [
            { labelKey: "links.home", href: `/${lng}` },
            { labelKey: "links.weatherMap", href: `/${lng}/weather-map` },
            { labelKey: "links.stations", href: `/${lng}/stations` },
            { labelKey: "links.warnings", href: `/${lng}/warnings` },
            { labelKey: "links.fthiotidaForecast", href: `/${lng}/fthiotida-forecast` },
        ],
    },
    {
        titleKey: "groups.about",
        links: [
            { labelKey: "links.blog", href: "/blog" },
            { labelKey: "links.aboutUs", href: `/${lng}/about-us` },
            { labelKey: "links.privacy", href: `/${lng}/privacy` },
        ],
    },
];

const GROUP_HEADING_CLASS = "mb-1 text-xs font-semibold uppercase tracking-[0.08em] text-accent";

const FooterIcon = ({ path }: { path: string }) => (
    <span aria-hidden="true" className="size-[18px] shrink-0">
        <SvgInline path={path} className="fill-current" />
    </span>
);

export default async function SiteFooter({ lng }: SiteFooterProps) {
    await i18next.loadNamespaces("footer");
    const t = i18next.getFixedT(lng, "footer");
    const contact = await getContactTranslations(lng);
    const { site_name, bluesky_url } = configuration.metadata;
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-primary text-white">
            <div className="mx-auto grid max-w-screen-xl gap-7 px-4 pt-8 md:grid-cols-3 md:px-8 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-12 lg:px-20 lg:pt-14">
                <div className="flex flex-col gap-3 md:col-span-3 lg:col-span-1 lg:gap-4">
                    <Link
                        href={`/${lng}`}
                        aria-label={t("logoLabel")}
                        className="block w-[150px] lg:w-[180px]"
                    >
                        <Image
                            src="/assets/logo-dark.png"
                            width={1520}
                            height={400}
                            sizes="180px"
                            alt={site_name}
                            className="block h-auto w-full"
                        />
                    </Link>
                    <p className="m-0 max-w-xs text-[15px] leading-[1.55] text-[#C4C9CC]">
                        {t("brandLine")}
                    </p>
                </div>
                {buildFooterGroups(lng).map((group) => (
                    <nav
                        key={group.titleKey}
                        aria-label={t(group.titleKey)}
                        className="flex flex-col lg:gap-3"
                    >
                        <h2 className={GROUP_HEADING_CLASS}>{t(group.titleKey)}</h2>
                        {group.links.map((link) => (
                            <FooterLink key={link.href} href={link.href}>
                                {t(link.labelKey)}
                            </FooterLink>
                        ))}
                    </nav>
                ))}
                <div className="flex flex-col lg:gap-3">
                    <h2 className={GROUP_HEADING_CLASS}>{t("groups.contact")}</h2>
                    <ContactDialog
                        lng={lng}
                        copy={contact.dialog}
                        triggerClassName={`${FOOTER_LINK_CLASS} gap-2.5 text-left`}
                    >
                        <FooterIcon path="/icons/mail.svg" />
                        {contact.trigger}
                    </ContactDialog>
                    <a
                        href={bluesky_url}
                        target="_blank"
                        rel="me noopener noreferrer"
                        className={`${FOOTER_LINK_CLASS} gap-2.5`}
                    >
                        <FooterIcon path="/icons/bluesky.svg" />
                        Bluesky
                    </a>
                </div>
            </div>
            <div className="mx-auto max-w-screen-xl px-4 md:px-8 lg:px-20">
                <p className="m-0 mt-7 border-t border-white/[.14] pb-6 pt-[18px] text-[13px] text-[#AAB1B6] lg:mt-12 lg:pb-7 lg:pt-5">
                    © 2023 - {currentYear} {site_name}
                </p>
            </div>
        </footer>
    );
}
