import { z } from "zod";
import { directusFieldsFromSchema, jsonColumn } from "@/schemas/directusFields";
import { DataServiceError, fetchItems } from "../directus";

const schema = z.object({
    id: z.number(),
    name: z.string().nullable(),
    location: jsonColumn(z.object({ coordinates: z.array(z.number()) })).nullable(),
    pressure: z
        .number()
        .nullable()
        .transform((value) => value || null),
    prefecture: z.object({
        label: z.string(),
        translations: z.array(z.object({ name: z.string() })).optional(),
    }),
});
const row = (id: unknown) => ({
    id,
    name: "Lamia",
    location: null,
    pressure: 0,
    prefecture: { label: "fthiotida" },
});

const respond = (body: unknown, status = 200) => {
    global.fetch = jest.fn().mockResolvedValue({
        ok: status < 400,
        status,
        statusText: "Status text",
        json: async () => body,
    });
};
const requestedUrl = () => new URL((global.fetch as jest.Mock).mock.calls[0][0], "http://test");

describe("directusFieldsFromSchema", () => {
    it("lists every column, follows relations and keeps JSON columns whole", () => {
        expect(directusFieldsFromSchema(schema)).toEqual([
            "id",
            "name",
            "location",
            "pressure",
            "prefecture.label",
            "prefecture.translations.name",
        ]);
    });
});

describe("fetchItems", () => {
    let consoleError: jest.SpyInstance;

    beforeEach(() => {
        consoleError = jest.spyOn(console, "error").mockImplementation(() => undefined);
    });

    afterEach(() => consoleError.mockRestore());

    it("requests the schema's fields and all rows by default", async () => {
        respond({ data: [] });
        await fetchItems("stations", schema);

        expect(requestedUrl().pathname).toContain("items/stations");
        expect(requestedUrl().searchParams.get("fields")).toBe(
            directusFieldsFromSchema(schema).join(",")
        );
        expect(requestedUrl().searchParams.get("limit")).toBe("-1");
        expect(requestedUrl().searchParams.has("filter")).toBe(false);
    });

    it("sends the filter, sort, limit and cache options", async () => {
        respond({ data: [] });
        const next = { revalidate: 60, tags: ["stations"] };
        await fetchItems("stations", schema, {
            filter: { status: { _eq: "published" } },
            sort: "-id",
            limit: 1,
            next,
        });

        const { searchParams } = requestedUrl();
        expect(JSON.parse(searchParams.get("filter")!)).toEqual({ status: { _eq: "published" } });
        expect(searchParams.get("sort")).toBe("-id");
        expect(searchParams.get("limit")).toBe("1");
        expect((global.fetch as jest.Mock).mock.calls[0][1]).toMatchObject({ next });
    });

    it("returns the parsed rows", async () => {
        respond({ data: [row(1)] });

        expect(await fetchItems("stations", schema)).toEqual([{ ...row(1), pressure: null }]);
        expect(consoleError).not.toHaveBeenCalled();
    });

    it("skips a bad row and logs it", async () => {
        respond({ data: [row(1), row("broken"), row(3)] });

        expect((await fetchItems("stations", schema)).map((item) => item.id)).toEqual([1, 3]);
        expect(consoleError).toHaveBeenCalledTimes(1);
        expect(consoleError.mock.calls[0][0]).toContain("1 of 3");
    });

    it("throws when every row is bad", async () => {
        respond({ data: [row("a"), row("b")] });

        await expect(fetchItems("stations", schema)).rejects.toThrow(/stations.*id/);
    });

    it("throws a DataServiceError with the status when Directus refuses", async () => {
        respond({}, 403);

        const error = await fetchItems("stations", schema).catch((reason) => reason);
        expect(error).toBeInstanceOf(DataServiceError);
        expect(error.status).toBe(403);
    });

    it("throws a DataServiceError when the network fails", async () => {
        global.fetch = jest.fn().mockRejectedValue(new Error("offline"));

        const error = await fetchItems("stations", schema).catch((reason) => reason);
        expect(error).toBeInstanceOf(DataServiceError);
        expect(error.message).toMatch(/items\/stations.*offline/);
    });
});
