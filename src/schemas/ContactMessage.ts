import { z } from "zod";

export const MESSAGE_MAX_LENGTH = 5000;

export const ContactMessageSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1)
        .max(100)
        .regex(/^[^\r\n]*$/),
    email: z.string().trim().max(254).pipe(z.email()),
    message_body: z.string().trim().min(10).max(MESSAGE_MAX_LENGTH),
});

export const ContactRequestSchema = ContactMessageSchema.extend({
    turnstileToken: z.string().min(1).max(2048),
});

export type ContactMessage = z.infer<typeof ContactMessageSchema>;
export type ContactRequest = z.infer<typeof ContactRequestSchema>;
