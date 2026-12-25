import { ContactMessageSchema } from "../ContactMessage";

const validMessage = {
    name: "Μαρία Παππά",
    email: "maria@example.com",
    message_body: "Καλησπέρα από τη Στυλίδα",
};

describe("ContactMessageSchema", () => {
    it("trims every field", () => {
        const parsed = ContactMessageSchema.parse({
            name: "  Μαρία Παππά ",
            email: " maria@example.com ",
            message_body: "  Καλησπέρα από τη Στυλίδα\n",
        });

        expect(parsed).toEqual(validMessage);
    });

    it.each([
        ["blank name", { name: "   " }],
        ["name over 100 characters", { name: "a".repeat(101) }],
        ["name with a line break", { name: "Maria\nBcc: other@example.com" }],
        ["incomplete email", { email: "maria@example" }],
        ["short message", { message_body: "Γεια" }],
        ["message over 5000 characters", { message_body: "a".repeat(5001) }],
    ])("rejects a %s", (_label, override) => {
        expect(ContactMessageSchema.safeParse({ ...validMessage, ...override }).success).toBe(
            false
        );
    });
});
