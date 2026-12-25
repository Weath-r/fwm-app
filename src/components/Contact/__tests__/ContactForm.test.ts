import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import contactTranslations from "@/i18n/locales/en/contact.json";
import ContactForm from "../ContactForm";

let widgetProps: { onToken: (token: string | null) => void; onUnavailable: () => void };

jest.mock("../TurnstileWidget", () => ({
    __esModule: true,
    default: (props: typeof widgetProps) => {
        widgetProps = props;
        return null;
    },
}));

const copy = contactTranslations.dialog;

describe("ContactForm", () => {
    let container: HTMLDivElement;
    let root: Root;
    const onSent = jest.fn();

    const field = (name: string) =>
        container.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${name}"]`)!;

    const fill = (name: string, value: string) =>
        act(async () => {
            const element = field(name);
            Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), "value")!.set!.call(
                element,
                value
            );
            element.dispatchEvent(new Event("input", { bubbles: true }));
        });

    const fillValidMessage = async () => {
        await fill("name", "Maria");
        await fill("email", "maria@example.com");
        await fill("message_body", "Hello from Stylida");
    };

    const submit = () =>
        act(async () => {
            container
                .querySelector("form")!
                .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        });

    const alertText = () => container.querySelector("[role=alert]")?.textContent ?? "";

    beforeEach(async () => {
        // ts-jest compiles JSX with the classic runtime, which expects a global React.
        Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
        onSent.mockClear();
        global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 201 });
        container = document.body.appendChild(document.createElement("div"));
        root = createRoot(container);
        await act(async () =>
            root.render(React.createElement(ContactForm, { lng: "en", copy, onSent }))
        );
    });

    afterEach(async () => {
        await act(async () => root.unmount());
        container.remove();
    });

    it("marks every invalid field, focuses the first and sends nothing", async () => {
        await submit();

        expect(container.textContent).toContain(copy.errors.name);
        expect(container.textContent).toContain(copy.errors.email);
        expect(container.textContent).toContain(copy.errors.message_body);
        expect(document.activeElement).toBe(field("name"));
        expect(global.fetch).not.toHaveBeenCalled();
    });

    it("waits for the security check before sending", async () => {
        await fillValidMessage();
        await submit();

        expect(alertText()).toBe(copy.errors.challenge);
        expect(global.fetch).not.toHaveBeenCalled();
    });

    it("sends the message and reports the address", async () => {
        await fillValidMessage();
        await act(async () => widgetProps.onToken("token"));
        await submit();

        const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
        expect(url).toBe("/api/contact");
        expect(JSON.parse(init.body)).toEqual({
            name: "Maria",
            email: "maria@example.com",
            message_body: "Hello from Stylida",
            turnstileToken: "token",
        });
        expect(onSent).toHaveBeenCalledWith("maria@example.com");
    });

    it("keeps the text and needs a new token after a failure", async () => {
        (global.fetch as jest.Mock).mockResolvedValue({ ok: false, status: 502 });
        await fillValidMessage();
        await act(async () => widgetProps.onToken("token"));
        await submit();

        expect(onSent).not.toHaveBeenCalled();
        expect(alertText()).toBe(`${copy.failureTitle} ${copy.failureHint}`);
        expect(field("message_body").value).toBe("Hello from Stylida");

        await submit();
        expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it("says so when the security check cannot load", async () => {
        await act(async () => widgetProps.onUnavailable());

        expect(alertText()).toBe(`${copy.errors.unavailable} ${copy.failureHint}`);
    });

    it("counts characters and accepts a message at the limit", async () => {
        expect(container.textContent).toContain("0/5000");

        await fill("message_body", "a".repeat(5000));

        expect(container.textContent).toContain("5000/5000");
        expect(container.textContent).not.toContain(copy.errors.messageTooLong);
    });

    it("warns while typing past the limit and blocks sending until it is shortened", async () => {
        await fillValidMessage();
        await act(async () => widgetProps.onToken("token"));
        await fill("message_body", "a".repeat(5001));

        expect(container.textContent).toContain("5001/5000");
        expect(container.textContent).toContain(copy.errors.messageTooLong);
        expect(field("message_body").getAttribute("aria-invalid")).toBe("true");

        await submit();
        expect(global.fetch).not.toHaveBeenCalled();

        await fill("message_body", "Hello from Stylida");
        expect(container.textContent).not.toContain(copy.errors.messageTooLong);

        await submit();
        expect(global.fetch).toHaveBeenCalledTimes(1);
    });
});
