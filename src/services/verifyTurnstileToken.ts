import "server-only";
import { z } from "zod";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const REQUEST_TIMEOUT_MS = 10_000;
const SECRET_ERROR_CODES = ["missing-input-secret", "invalid-input-secret", "internal-error"];

const SiteverifyResponseSchema = z.object({
    success: z.boolean(),
    "error-codes": z.array(z.string()).default([]),
});

/** Resolves to whether the visitor passed; throws when Cloudflare could not give a verdict. */
export const verifyTurnstileToken = async (token: string, secret: string): Promise<boolean> => {
    const response = await fetch(SITEVERIFY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret, response: token }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    const result = SiteverifyResponseSchema.parse(await response.json());
    const serviceErrors = result["error-codes"].filter((code) => SECRET_ERROR_CODES.includes(code));
    if (serviceErrors.length > 0) {
        throw new Error(`Turnstile verification unavailable: ${serviceErrors.join(", ")}`);
    }
    return result.success;
};
