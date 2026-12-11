jest.mock("sanitize-html", () => jest.fn());

import { blogPostLastModified, blogPostUpdatedDay, localizeBlogHref } from "../blogHelpers";

describe("blogPostLastModified", () => {
    it("falls back to the published date when the post was never updated", () => {
        expect(blogPostLastModified({ published_date: "2026-12-03", date_updated: null })).toEqual(
            new Date("2026-12-03")
        );
    });

    it("uses the update date when the post was edited after publication", () => {
        expect(
            blogPostLastModified({
                published_date: "2026-12-03",
                date_updated: "2026-12-15T09:30:00.000Z",
            })
        ).toEqual(new Date("2026-12-15T09:30:00.000Z"));
    });

    it("keeps the published date when the last edit happened before publication", () => {
        expect(
            blogPostLastModified({
                published_date: "2026-12-03",
                date_updated: "2026-12-01T18:00:00.000Z",
            })
        ).toEqual(new Date("2026-12-03"));
    });
});

describe("blogPostUpdatedDay", () => {
    it("returns null when the post was never updated", () => {
        expect(blogPostUpdatedDay({ published_date: "2026-12-03", date_updated: null })).toBeNull();
    });

    it("returns null when the post was only edited on or before its publication day", () => {
        expect(
            blogPostUpdatedDay({
                published_date: "2026-12-03",
                date_updated: "2026-12-03T15:00:00.000Z",
            })
        ).toBeNull();
    });

    it("returns the Greek calendar day of a later update", () => {
        expect(
            blogPostUpdatedDay({
                published_date: "2026-12-03",
                date_updated: "2026-12-15T09:30:00.000Z",
            })
        ).toBe("2026-12-15");
    });

    it("counts a late-evening UTC edit on the next Greek day", () => {
        expect(
            blogPostUpdatedDay({
                published_date: "2026-12-03",
                date_updated: "2026-12-03T22:30:00.000Z",
            })
        ).toBe("2026-12-04");
    });
});

describe("localizeBlogHref", () => {
    it.each([
        ["/", "/el"],
        ["/warnings", "/el/warnings"],
        ["/weather-map?layer=wind#map", "/el/weather-map?layer=wind#map"],
        ["https://myweathr.com/", "https://myweathr.com/el"],
        ["https://myweathr.com/warnings", "https://myweathr.com/el/warnings"],
    ])("adds the Greek prefix to %s", (href, expected) => {
        expect(localizeBlogHref(href)).toBe(expected);
    });

    it.each([
        "/el/warnings",
        "/en/station/71/Volos",
        "/en",
        "/blog/6/ti-einai-themikos-tholos",
        "/blog?category=odigos",
        "/assets/logo.png",
        "/api/el/share-card",
        "/embed/el/fthiotida",
        "/sitemap.xml",
        "https://myweathr.com/el/warnings",
        "https://www.meteo.gr/stations/volos",
        "//cdn.example.com/warnings",
        "#section",
        "mailto:info@example.com",
        "warnings",
    ])("leaves %s unchanged", (href) => {
        expect(localizeBlogHref(href)).toBe(href);
    });
});
