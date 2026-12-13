import { NextResponse, NextRequest } from "next/server";
import acceptLanguage from "accept-language";
import { fallbackLng, cookieName, headerName } from "@/i18n/settings";
import configuration from "@/app/appConfig";
import { canonicalStationRedirectPath } from "@/helpers/stationRoutes";
import { getStationUrlSegments } from "@/services/getStationUrlSegments";

const languages = configuration.languages.map((lang) => lang.id);
acceptLanguage.languages(languages);

export const config = {
    matcher: [
        "/((?!api|_next/static|_next/image|sitemap|blog|embed|robots.txt|assets|favicon.ico|sw.js|[^/]+\\.[a-z0-9]+$).*)",
    ],
};

const STATION_PATH_PATTERN = /\/(station|live-weather-conditions)\/\d+\//;

const resolveCanonicalStationPath = async (pathname: string): Promise<string | null> => {
    if (!STATION_PATH_PATTERN.test(pathname)) {
        return null;
    }
    const urlSegments = await getStationUrlSegments();
    return urlSegments ? canonicalStationRedirectPath(pathname, urlSegments) : null;
};

export async function proxy(req: NextRequest) {
    if (req.nextUrl.pathname.indexOf("icon") > -1 || req.nextUrl.pathname.indexOf("chrome") > -1) {
        return NextResponse.next();
    }
    let lng: string | undefined | null;
    if (req.cookies.has(cookieName)) {
        lng = acceptLanguage.get(req.cookies.get(cookieName)?.value);
    }
    if (!lng) {
        lng = acceptLanguage.get(req.headers.get("Accept-Language"));
    }
    if (!lng) {
        lng = fallbackLng;
    }

    const lngInPath = languages.find((loc: any) => req.nextUrl.pathname.startsWith(`/${loc}`));
    const headers = new Headers(req.headers);
    headers.set(headerName, lngInPath || lng);

    if (!lngInPath && !req.nextUrl.pathname.startsWith("/_next")) {
        const localizedPath = `/${lng}${req.nextUrl.pathname}`;
        const targetPath = (await resolveCanonicalStationPath(localizedPath)) ?? localizedPath;
        const hasLanguagePreference =
            req.cookies.has(cookieName) || req.headers.has("Accept-Language");
        return NextResponse.redirect(
            new URL(`${targetPath}${req.nextUrl.search}`, req.url),
            hasLanguagePreference ? 307 : 308
        );
    }

    const canonicalStationPath = await resolveCanonicalStationPath(req.nextUrl.pathname);
    if (canonicalStationPath) {
        return NextResponse.redirect(
            new URL(`${canonicalStationPath}${req.nextUrl.search}`, req.url),
            308
        );
    }

    if (req.headers.has("referer")) {
        const refererUrl = new URL(req.headers.get("referer") || "");
        const lngInReferer = languages.find((l: any) => refererUrl.pathname.startsWith(`/${l}`));
        const response = NextResponse.next({ headers });
        if (lngInReferer) {
            response.cookies.set(cookieName, lngInReferer);
        }
        return response;
    }

    return NextResponse.next({ headers });
}
