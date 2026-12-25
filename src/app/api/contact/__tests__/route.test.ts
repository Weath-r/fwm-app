/**
 * @jest-environment node
 */
import { POST } from "../route";

const validBody = {
    name: "Maria",
    email: "maria@example.com",
    message_body: "Hello from Stylida",
    turnstileToken: "token",
};

const buildRequest = (body: unknown): Request =>
    new Request("http://localhost/api/contact", {
        method: "POST",
        body: typeof body === "string" ? body : JSON.stringify(body),
    });

describe("POST /api/contact", () => {
    const originalSecret = process.env.TURNSTILE_SECRET_KEY;
    const originalFetch = global.fetch;
    let siteverifyResult: unknown;
    let directusStatus: number;

    const directusCalls = () =>
        (global.fetch as jest.Mock).mock.calls.filter(([url]) => url.includes("items/messages"));

    beforeEach(() => {
        process.env.TURNSTILE_SECRET_KEY = "secret";
        siteverifyResult = { success: true };
        directusStatus = 204;
        jest.spyOn(console, "error").mockImplementation(() => undefined);
        global.fetch = jest.fn(async (url: string) =>
            url.includes("siteverify")
                ? Response.json(siteverifyResult)
                : new Response(null, { status: directusStatus })
        ) as unknown as typeof fetch;
    });

    afterEach(() => {
        jest.restoreAllMocks();
        global.fetch = originalFetch;
    });

    afterAll(() => {
        if (originalSecret === undefined) delete process.env.TURNSTILE_SECRET_KEY;
        else process.env.TURNSTILE_SECRET_KEY = originalSecret;
    });

    it("stores the message with the server-side referrer", async () => {
        const response = await POST(buildRequest({ ...validBody, referrer: "spoofed" }));

        expect(response.status).toBe(201);
        expect(directusCalls()).toHaveLength(1);
        expect(JSON.parse(directusCalls()[0][1].body)).toEqual({
            name: "Maria",
            email: "maria@example.com",
            message_body: "Hello from Stylida",
            referrer: "myWeathr.com - Contact form",
        });
    });

    it.each([
        ["malformed JSON", "{"],
        ["an invalid email", { ...validBody, email: "maria" }],
        ["a missing token", { ...validBody, turnstileToken: undefined }],
    ])("returns 400 for %s without calling any service", async (_label, body) => {
        const response = await POST(buildRequest(body));

        expect(response.status).toBe(400);
        expect(global.fetch).not.toHaveBeenCalled();
    });

    it("returns 403 and stores nothing when the challenge fails", async () => {
        siteverifyResult = { success: false, "error-codes": ["invalid-input-response"] };

        const response = await POST(buildRequest(validBody));

        expect(response.status).toBe(403);
        expect(directusCalls()).toHaveLength(0);
    });

    it("returns 502 and stores nothing when the Turnstile secret is rejected", async () => {
        siteverifyResult = { success: false, "error-codes": ["invalid-input-secret"] };

        const response = await POST(buildRequest(validBody));

        expect(response.status).toBe(502);
        expect(directusCalls()).toHaveLength(0);
    });

    it("returns 502 when Directus rejects the message", async () => {
        directusStatus = 403;

        expect((await POST(buildRequest(validBody))).status).toBe(502);
    });

    it("returns 500 when the secret is not configured", async () => {
        delete process.env.TURNSTILE_SECRET_KEY;

        expect((await POST(buildRequest(validBody))).status).toBe(500);
        expect(global.fetch).not.toHaveBeenCalled();
    });
});
