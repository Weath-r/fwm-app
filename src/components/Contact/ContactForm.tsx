"use client";

import { useRef, useState, type FormEvent } from "react";
import { ExclamationCircleIcon } from "@heroicons/react/24/outline";
import {
    ContactMessageSchema,
    MESSAGE_MAX_LENGTH,
    type ContactMessage,
} from "@/schemas/ContactMessage";
import { CONTACT_BUTTON_CLASS, type ContactCopy } from "./contactCopy";
import TurnstileWidget from "./TurnstileWidget";

type ContactFormProps = {
    lng: string;
    copy: ContactCopy;
    onSent: (email: string) => void;
};

type FieldName = keyof ContactMessage;
type FormStatus = "idle" | "sending" | "challengePending" | "unavailable" | "failed";

const FIELDS: { name: FieldName; type?: string; autoComplete?: string }[] = [
    { name: "name", type: "text", autoComplete: "name" },
    { name: "email", type: "email", autoComplete: "email" },
    { name: "message_body" },
];

const FIELD_CLASS =
    "w-full rounded-lg bg-white px-3.5 text-base text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:bg-[#F1F4F5]";

export default function ContactForm({ lng, copy, onSent }: ContactFormProps) {
    const formRef = useRef<HTMLFormElement>(null);
    const [values, setValues] = useState<ContactMessage>({ name: "", email: "", message_body: "" });
    const [invalidFields, setInvalidFields] = useState<FieldName[]>([]);
    const [status, setStatus] = useState<FormStatus>("idle");
    const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
    const [challengeAttempt, setChallengeAttempt] = useState(0);

    const isSending = status === "sending";
    const messageLength = values.message_body.trim().length;
    const isMessageTooLong = messageLength > MESSAGE_MAX_LENGTH;
    const hasProblem =
        status === "failed" || status === "unavailable" || status === "challengePending";

    const updateField = (field: FieldName, value: string) => {
        setValues((prev) => ({ ...prev, [field]: value }));
        setInvalidFields((prev) => prev.filter((invalidField) => invalidField !== field));
    };

    const requestNewToken = () => {
        setTurnstileToken(null);
        setChallengeAttempt((prev) => prev + 1);
    };

    const handleToken = (token: string | null) => {
        setTurnstileToken(token);
        if (token) {
            setStatus((prev) =>
                prev === "challengePending" || prev === "unavailable" ? "idle" : prev
            );
        }
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        if (isSending) return;

        const parsedMessage = ContactMessageSchema.safeParse(values);
        if (!parsedMessage.success) {
            const failedFields = parsedMessage.error.issues.map((issue) => issue.path[0]);
            const invalid = FIELDS.map((field) => field.name).filter((name) =>
                failedFields.includes(name)
            );
            setInvalidFields(invalid);
            formRef.current?.querySelector<HTMLElement>(`[name="${invalid[0]}"]`)?.focus();
            return;
        }
        if (!turnstileToken) {
            if (status === "unavailable") requestNewToken();
            setStatus("challengePending");
            return;
        }

        setStatus("sending");
        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...parsedMessage.data, turnstileToken }),
            });
            if (!response.ok) throw new Error(`Contact request failed: ${response.status}`);
            onSent(parsedMessage.data.email);
        } catch {
            setStatus("failed");
            requestNewToken();
        }
    };

    return (
        <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <p className="m-0 text-base leading-6 text-[#526773]">{copy.intro}</p>
            {FIELDS.map(({ name, type, autoComplete }) => {
                const isMessage = name === "message_body";
                const isTooLong = isMessage && isMessageTooLong;
                const isInvalid = isTooLong || invalidFields.includes(name);
                const fieldId = `contact-${name}`;
                const errorId = `${fieldId}-error`;
                const counterId = `${fieldId}-counter`;
                const descriptionIds = [isInvalid && errorId, isMessage && counterId];
                const fieldProps = {
                    id: fieldId,
                    name,
                    value: values[name],
                    disabled: isSending,
                    required: true,
                    "aria-invalid": isInvalid,
                    "aria-describedby": descriptionIds.filter(Boolean).join(" ") || undefined,
                    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                        updateField(name, event.target.value),
                };
                const borderClass = isInvalid
                    ? "border-2 border-danger"
                    : "border border-[#7A8E9A]";
                return (
                    <div key={name} className="flex flex-col gap-1.5">
                        <label htmlFor={fieldId} className="text-[15px] font-semibold leading-5">
                            {copy.fields[name]}
                        </label>
                        {type ? (
                            <input
                                {...fieldProps}
                                type={type}
                                autoComplete={autoComplete}
                                className={`${FIELD_CLASS} ${borderClass} h-12`}
                            />
                        ) : (
                            <textarea
                                {...fieldProps}
                                className={`${FIELD_CLASS} ${borderClass} h-28 resize-none py-2.5`}
                            />
                        )}
                        {(isInvalid || isMessage) && (
                            <div className="flex items-start gap-3 text-sm leading-5">
                                {isInvalid && (
                                    <p
                                        id={errorId}
                                        role={isTooLong ? "status" : undefined}
                                        className="m-0 flex gap-1.5 text-danger"
                                    >
                                        <ExclamationCircleIcon
                                            className="mt-0.5 size-4 shrink-0"
                                            aria-hidden
                                        />
                                        {isTooLong ? copy.errors.messageTooLong : copy.errors[name]}
                                    </p>
                                )}
                                {isMessage && (
                                    <span
                                        id={counterId}
                                        className={`ml-auto shrink-0 tabular-nums ${
                                            isTooLong
                                                ? "font-semibold text-danger"
                                                : "text-[#526773]"
                                        }`}
                                    >
                                        {messageLength}/{MESSAGE_MAX_LENGTH}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                );
            })}
            <TurnstileWidget
                key={challengeAttempt}
                lng={lng}
                onToken={handleToken}
                onUnavailable={() =>
                    setStatus((prev) => (prev === "sending" ? prev : "unavailable"))
                }
            />
            {hasProblem && (
                <div
                    role="alert"
                    className="flex gap-2.5 rounded-lg bg-[#FBEDEF] px-3.5 py-3 text-[15px] leading-[22px]"
                >
                    <ExclamationCircleIcon
                        className="mt-0.5 size-[18px] shrink-0 text-danger"
                        aria-hidden
                    />
                    {status === "challengePending" ? (
                        <span>{copy.errors.challenge}</span>
                    ) : (
                        <span>
                            <strong className="font-semibold">
                                {status === "failed" ? copy.failureTitle : copy.errors.unavailable}
                            </strong>{" "}
                            {copy.failureHint}
                        </span>
                    )}
                </div>
            )}
            <button type="submit" disabled={isSending} className={CONTACT_BUTTON_CLASS}>
                {isSending && (
                    <span
                        aria-hidden="true"
                        className="size-5 rounded-full border-2 border-white/35 border-t-white motion-safe:animate-spin"
                    />
                )}
                {isSending ? copy.sending : status === "failed" ? copy.retry : copy.submit}
            </button>
            <p className="m-0 text-sm leading-5 text-[#526773]">
                {copy.privacyNote}{" "}
                <a
                    href={`/${lng}/privacy`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-primary underline"
                >
                    {copy.privacyLink}
                </a>
            </p>
        </form>
    );
}
