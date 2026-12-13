type NODE_MODE = "development" | "production" | "test";

type AppConfig = {
    baseUrl?: string;
    env: NODE_MODE;
    appVersion: string;
    forecastJsonFolder: string;
    languages: { id: string; name: string }[];
    defaultLocale: string;
    assetsVersion: string;
    baseMapToken: string;
    metadata: {
        site_name: string;
        site_url: string;
        contact_email: string;
        bluesky_url: string;
    };
};

const configuration: AppConfig = {
    baseUrl: process.env.NEXT_PUBLIC_APP_BASE_URL,
    env: process.env.NODE_ENV,
    appVersion: process.env.NEXT_PUBLIC_APP_VERSION ?? "0.0.1",
    forecastJsonFolder: process.env.NEXT_PUBLIC_FORECAST_JSON_FOLDER ?? "",
    assetsVersion: process.env.NEXT_PUBLIC_ASSETS_VERSION ?? "1",
    baseMapToken: process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "",
    languages: [
        {
            id: "el",
            name: "ΕΛ",
        },
        {
            id: "en",
            name: "ΕΝ",
        },
    ],
    defaultLocale: "en",
    metadata: {
        site_name: "myWEATHR",
        site_url: "https://myweathr.com",
        contact_email: "info@myweathr.com",
        bluesky_url: "https://bsky.app/profile/myweathr.com",
    },
};

export const AppLanguages = configuration.languages.map((lang) => lang.id);
export default configuration;
