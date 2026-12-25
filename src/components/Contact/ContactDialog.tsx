"use client";

import { useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { XMarkIcon } from "@heroicons/react/24/outline";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogTrigger,
} from "@/components/Common/CommonDialog";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type { ContactCopy } from "./contactCopy";
import ContactSuccess from "./ContactSuccess";

const ContactForm = dynamic(() => import("./ContactForm"), {
    ssr: false,
    loading: () => <div className="h-[520px]" />,
});

type ContactDialogProps = {
    lng: string;
    copy: ContactCopy;
    triggerClassName: string;
    children: ReactNode;
};

export default function ContactDialog({
    lng,
    copy,
    triggerClassName,
    children,
}: ContactDialogProps) {
    const isSmallScreen = useMediaQuery("(max-width: 639px)");
    // Fixed while open: switching variant on rotation would remount the form and lose its text.
    const [variant, setVariant] = useState<"centered" | "sheet">("centered");
    const [sentToEmail, setSentToEmail] = useState<string | null>(null);

    const handleOpenChange = (isOpen: boolean) => {
        if (!isOpen) return;
        setVariant(isSmallScreen ? "sheet" : "centered");
        setSentToEmail(null);
    };

    const closeButton = (
        <button
            type="button"
            aria-label={copy.close}
            className="grid size-11 shrink-0 place-items-center text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
            <XMarkIcon className="size-6" aria-hidden />
        </button>
    );
    const heading = <span className="text-2xl font-semibold leading-8">{copy.title}</span>;
    const isSheet = variant === "sheet";

    return (
        <Dialog onOpenChange={handleOpenChange}>
            <DialogTrigger className={triggerClassName}>{children}</DialogTrigger>
            <DialogContent
                variant={variant}
                flush
                scrollable
                dialogTitle={
                    isSheet ? (
                        copy.title
                    ) : (
                        <span className="flex-1 pl-2 text-primary">
                            {sentToEmail ? <span className="sr-only">{copy.title}</span> : heading}
                        </span>
                    )
                }
                closeModalButton={closeButton}
                onInteractOutside={(event) => event.preventDefault()}
            >
                {isSheet && (
                    <div className="sticky top-0 z-10 rounded-t-2xl bg-white pl-4 pr-1.5 pt-2">
                        <span
                            aria-hidden="true"
                            className="mx-auto block h-1 w-10 rounded-full bg-[#B9C6CD]"
                        />
                        <div className="flex items-center justify-between text-primary">
                            <span aria-hidden="true">{!sentToEmail && heading}</span>
                            <DialogClose asChild>{closeButton}</DialogClose>
                        </div>
                    </div>
                )}
                <div className="px-4 pb-6 text-primary sm:px-6">
                    {sentToEmail ? (
                        <ContactSuccess copy={copy} email={sentToEmail} />
                    ) : (
                        <ContactForm lng={lng} copy={copy} onSent={setSentToEmail} />
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
