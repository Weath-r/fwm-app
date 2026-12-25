"use client";

import { useEffect, useRef } from "react";
import { CheckIcon } from "@heroicons/react/24/outline";
import { DialogClose } from "@/components/Common/CommonDialog";
import { CONTACT_BUTTON_CLASS, type ContactCopy } from "./contactCopy";

type ContactSuccessProps = {
    copy: ContactCopy;
    email: string;
};

export default function ContactSuccess({ copy, email }: ContactSuccessProps) {
    const headingRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        headingRef.current?.focus();
    }, []);

    return (
        <div className="flex flex-col items-center gap-3 text-center">
            <span className="grid size-14 place-items-center rounded-full border-2 border-accent">
                <CheckIcon className="size-7 stroke-[2.5]" aria-hidden />
            </span>
            <h2
                ref={headingRef}
                tabIndex={-1}
                className="m-0 mt-1 text-2xl font-semibold leading-8 outline-none"
            >
                {copy.successTitle}
            </h2>
            <p className="m-0 mb-5 text-base leading-6 text-[#526773]">
                {copy.successHint}{" "}
                <strong className="break-words font-semibold text-primary">{email}</strong>.
            </p>
            <DialogClose className={CONTACT_BUTTON_CLASS}>{copy.close}</DialogClose>
        </div>
    );
}
