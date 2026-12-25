import "server-only";
import i18next from "@/i18n/i18next";
import type { ContactCopy } from "./contactCopy";

export const getContactTranslations = async (lng: string) => {
    await i18next.loadNamespaces("contact");
    const t = i18next.getFixedT(lng, "contact");
    return {
        trigger: t("trigger"),
        dialog: t("dialog", { returnObjects: true }) as ContactCopy,
    };
};
