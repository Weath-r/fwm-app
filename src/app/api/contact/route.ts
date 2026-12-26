import { ContactRequestSchema } from "@/schemas/ContactMessage";
import { requestDirectus } from "@/services/directus";
import { verifyTurnstileToken } from "@/services/verifyTurnstileToken";

const CONTACT_REFERRER = "myWeathr.com - Contact form";

const errorResponse = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
    if (!turnstileSecret) {
        console.error("Contact form: TURNSTILE_SECRET_KEY is not configured");
        return errorResponse("not_configured", 500);
    }

    const parsedRequest = ContactRequestSchema.safeParse(await request.json().catch(() => null));
    if (!parsedRequest.success) {
        return errorResponse("invalid_input", 400);
    }
    const { turnstileToken, ...contactMessage } = parsedRequest.data;

    try {
        if (!(await verifyTurnstileToken(turnstileToken, turnstileSecret))) {
            return errorResponse("challenge_failed", 403);
        }
        await requestDirectus("items/messages", {
            method: "POST",
            body: JSON.stringify({ ...contactMessage, referrer: CONTACT_REFERRER }),
        });
    } catch (error) {
        console.error("Contact form:", error instanceof Error ? error.message : "Unknown error");
        return errorResponse("unavailable", 502);
    }

    return Response.json({ sent: true }, { status: 201 });
}
