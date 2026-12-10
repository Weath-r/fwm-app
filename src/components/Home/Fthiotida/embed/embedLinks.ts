import configuration from "@/app/appConfig";

export const embedLink = (path: string, partner: string | null): string => {
    const url = new URL(path, configuration.metadata.site_url);
    url.searchParams.set("utm_source", partner ?? "embed");
    url.searchParams.set("utm_medium", "embed");
    url.searchParams.set("utm_campaign", "diorama");
    return url.toString();
};
