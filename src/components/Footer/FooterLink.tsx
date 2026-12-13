"use client";

import Link from "next/link";
import { FOOTER_LINK_CLASS } from "./footerStyles";

type FooterLinkProps = {
    href: string;
    children: React.ReactNode;
};

export default function FooterLink({ href, children }: FooterLinkProps) {
    return (
        <Link href={href} className={FOOTER_LINK_CLASS} aria-label="page">
            {children}
        </Link>
    );
}
