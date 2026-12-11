import { canonicalStationRedirectPath } from "../stationRoutes";

const urlSegments = new Map([
    [71, "Volos"],
    [46, "Amfiklia_(Train_station)"],
]);

describe("canonicalStationRedirectPath", () => {
    it.each([
        ["/el/station/71/%CE%92%CF%8C%CE%BB%CE%BF%CF%82", "/el/station/71/Volos"],
        ["/en/station/46/Amfikleia_(Rain_station)", "/en/station/46/Amfiklia_(Train_station)"],
        [
            "/el/live-weather-conditions/46/Amfikleia_(Rain_station)",
            "/el/live-weather-conditions/46/Amfiklia_(Train_station)",
        ],
        ["/el/station/71/Volos/", "/el/station/71/Volos"],
    ])("redirects %s to %s", (pathname, expected) => {
        expect(canonicalStationRedirectPath(pathname, urlSegments)).toBe(expected);
    });

    it.each([
        "/el/station/71/Volos",
        "/en/live-weather-conditions/46/Amfiklia_(Train_station)",
        "/en/station/46/Amfiklia_%28Train_station%29",
        "/el/station/999/Unknown",
        "/el/station/71/Volos/opengraph-image",
        "/el/stations",
        "/el/weather-map",
    ])("leaves %s alone", (pathname) => {
        expect(canonicalStationRedirectPath(pathname, urlSegments)).toBeNull();
    });
});
