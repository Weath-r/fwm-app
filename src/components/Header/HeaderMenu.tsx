import { useConfigurationStore } from "@/stores/configurationStore";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePostHog } from "posthog-js/react";
import { useT } from "@/i18n/client";
import { calculateActiveClass } from "@/helpers/internationalization";
import HeaderChangeLanguageMenu from "./HeaderChangeLanguageMenu";
import SearchButton from "./SearchButton";

export default function HeaderMenu() {
    const pathname = usePathname();
    const { menu } = useConfigurationStore();
    const { i18n } = useT("common");
    const selectedLanguage = i18n.language;
    const posthog = usePostHog();

    return (
        <section className="flex items-center">
            {menu.map((element) => (
                <Link
                    className={`px-2 text-lg text-primary ${
                        calculateActiveClass(pathname, element.pathName, selectedLanguage)
                            ? "font-bold text-success"
                            : ""
                    }`}
                    href={`/${selectedLanguage}/${element.pathName}`}
                    key={element.text}
                    data-umami-event="header_menu_nav_clicked"
                    data-umami-event-path_name={element.pathName}
                    data-umami-event-text={element.text}
                    onClick={() =>
                        posthog?.capture("header_menu_nav_clicked", {
                            pathName: element.pathName,
                            text: element.text,
                        })
                    }
                >
                    {i18n.getFixedT(selectedLanguage, "common")(element.value)}
                </Link>
            ))}
            <div className="mr-2 border-l-2 border-light_white pl-2 align-middle flex items-center gap-2">
                <SearchButton />
                <HeaderChangeLanguageMenu></HeaderChangeLanguageMenu>
            </div>
        </section>
    );
}
