import type contactTranslations from "@/i18n/locales/en/contact.json";

export type ContactCopy = (typeof contactTranslations)["dialog"];

export const CONTACT_BUTTON_CLASS =
    "flex h-12 w-full items-center justify-center gap-2.5 rounded-lg bg-primary text-base font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:bg-[#526773]";
