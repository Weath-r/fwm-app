const STATION_ROUTE_PATTERN =
    /^\/([a-z]{2})\/(station|live-weather-conditions)\/(\d+)\/([^/]+)\/?$/;

const decodeUrlSegment = (segment: string): string | null => {
    try {
        return decodeURIComponent(segment);
    } catch {
        return null;
    }
};

export const canonicalStationRedirectPath = (
    pathname: string,
    urlSegments: ReadonlyMap<number, string>
): string | null => {
    const match = STATION_ROUTE_PATTERN.exec(pathname);
    if (!match) {
        return null;
    }

    const [, lng, routeSegment, stationId, urlSegment] = match;
    const canonicalUrlSegment = urlSegments.get(Number(stationId));
    if (!canonicalUrlSegment) {
        return null;
    }

    const canonicalPath = `/${lng}/${routeSegment}/${stationId}/${canonicalUrlSegment}`;
    const isCanonical =
        decodeUrlSegment(urlSegment) === canonicalUrlSegment && !pathname.endsWith("/");
    return isCanonical ? null : canonicalPath;
};
