jest.mock("sanitize-html", () => jest.fn());

import { blogPostLastModified, blogPostUpdatedDay } from "../blogHelpers";

describe("blogPostLastModified", () => {
    it("falls back to the published date when the post was never updated", () => {
        expect(
            blogPostLastModified({ published_date: "2026-12-03", date_updated: null })
        ).toEqual(new Date("2026-12-03"));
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
