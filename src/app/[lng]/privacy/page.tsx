import { getT } from "@/i18n";
import ContactDialog from "@/components/Contact/ContactDialog";
import { getContactTranslations } from "@/components/Contact/getContactTranslations";
import JsonLd from "@/components/Seo/JsonLd";
import { buildBreadcrumbSchema } from "@/helpers/seo/structuredData";
import configuration from "@/app/appConfig";
import { buildSocialMetadata } from "@/helpers/seo/socialMetadata";

type PrivacyParams = {
    params: Promise<{
        lng: string;
    }>;
};

export async function generateMetadata({ params }: { params: Promise<{ lng: string }> }) {
    const { lng } = await params;
    const { t } = await getT("pages");
    return {
        title: t("privacy.title"),
        description: t("privacy.description"),
        alternates: {
            canonical: `/${lng}/privacy`,
            languages: {
                en: "/en/privacy",
                el: "/el/privacy",
                "x-default": "/en/privacy",
            },
        },
        ...buildSocialMetadata({
            title: t("privacy.title"),
            description: t("privacy.description"),
            url: `${configuration.metadata.site_url}/${lng}/privacy`,
            locale: lng,
        }),
    };
}

const cardClass = "my-2 w-full rounded-xl bg-white p-4 drop-shadow-md lg:w-2/3";
const headingClass = "mb-2 text-lg font-semibold";
const linkClass = "font-bold text-success";

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
    return (
        <a href={href} className={linkClass} target="_blank" rel="noreferrer">
            {children}
        </a>
    );
}

type RenderContactLink = (label: string) => React.ReactNode;

const renderEnglishVersion = (contactLink: RenderContactLink) => (
    <main className="relative flex flex-1 flex-col">
        <div className="mx-4 mt-4 md:container md:mx-auto">
            <div className="flex flex-1 flex-col items-center justify-center text-primary">
                <h2 className="mb-4 text-2xl text-primary">Privacy</h2>
                <div className={cardClass}>
                    <p className="mb-2">
                        MyWeathr does not sell data, show ads or build profiles of its visitors.
                        This page explains what is recorded when you use the site, why, and for how
                        long. Questions or requests: {contactLink("contact form")}.
                    </p>
                    <p className="text-sm text-primary/60">Last updated: 24 December 2026</p>
                </div>
                <div className={cardClass}>
                    <h4 className={headingClass}>Server logs</h4>
                    <p className="mb-2">
                        Our server, in the European Union, records each request: your IP address,
                        the time, the page or file requested, the response, your browsers user
                        agent, the referring page and your preferred language. From the IP address
                        we look up the country and network provider on our own server.
                    </p>
                    <p className="mb-2">
                        We use these logs to keep the site secure and running, and to count visits
                        while telling people apart from automated traffic (search engines, bots).
                    </p>
                    <p>
                        Logs are deleted after <span className="font-bold">21 days</span>. Only
                        totals with no IP address or browser details are kept, for up to 13 months.
                    </p>
                </div>
                <div className={cardClass}>
                    <h4 className={headingClass}>Visitor statistics (Umami)</h4>
                    <p className="mb-2">
                        We measure which pages are read with{" "}
                        <ExternalLink href="https://umami.is">Umami</ExternalLink>, which runs on
                        our own server. It uses{" "}
                        <span className="font-bold">no cookies and no local storage</span>. It
                        records the pages viewed, the referring site, the browser, operating system
                        and device type, the country, region and city derived from the IP address,
                        and clicks on the menu and on station and city cards.
                    </p>
                    <p>
                        Your IP address is not stored. It is used only to find the location and,
                        together with your browser, to make an anonymous visitor code that changes
                        every month. We cannot identify you from this data.
                    </p>
                </div>
                <div className={cardClass}>
                    <h4 className={headingClass}>Contact form</h4>
                    <p className="mb-2">
                        When you send us a message, we store your name, email address and message on
                        our own server. We use them only to handle your request and reply to you,
                        and delete them once it is <span className="font-bold">resolved</span>.
                    </p>
                    <p>
                        Opening the form loads{" "}
                        <ExternalLink href="https://www.cloudflare.com/turnstile-privacy-policy/">
                            Cloudflare Turnstile
                        </ExternalLink>
                        , which protects it from spam. Cloudflare receives your IP address and
                        browser details under its own privacy policy.
                    </p>
                </div>
                <div className={cardClass}>
                    <h4 className={headingClass}>Cookies</h4>
                    <ul className="flex list-disc flex-col gap-1 pl-5">
                        <li>
                            <span className="font-bold">i18next</span>: remembers your language.
                        </li>
                    </ul>
                </div>
                <div className={cardClass}>
                    <h4 className={headingClass}>Maps</h4>
                    <p>
                        Map tiles are loaded directly from{" "}
                        <ExternalLink href="https://www.maptiler.com/privacy-policy/">
                            MapTiler
                        </ExternalLink>{" "}
                        and{" "}
                        <ExternalLink href="https://www.mapbox.com/legal/privacy">
                            Mapbox
                        </ExternalLink>
                        . When you open a map, they receive your IP address and browser details
                        under their own privacy policies.
                    </p>
                </div>
                <div className={cardClass}>
                    <h4 className={headingClass}>Your rights</h4>
                    <p className="mb-2">
                        Under the GDPR you can ask for access to, correction or deletion of your
                        data, restrict its use or object to it. Write to us through the{" "}
                        {contactLink("contact form")}. For server logs, tell us your IP address and
                        the time of your visit, as we have no other way to find your entries.
                    </p>
                </div>
            </div>
        </div>
    </main>
);

const renderGreekVersion = (contactLink: RenderContactLink) => (
    <main className="relative flex flex-1 flex-col">
        <div className="mx-4 mt-4 md:container md:mx-auto">
            <div className="flex flex-1 flex-col items-center justify-center text-primary">
                <h2 className="mb-4 text-2xl text-primary">Απόρρητο</h2>
                <div className={cardClass}>
                    <p className="mb-2">
                        Το MyWeathr δεν πουλά δεδομένα, δεν προβάλλει διαφημίσεις και δεν δημιουργεί
                        προφίλ επισκεπτών. Εδώ εξηγούμε τι καταγράφεται όταν χρησιμοποιείτε την
                        ιστοσελίδα, γιατί και για πόσο. Ερωτήσεις ή αιτήματα:{" "}
                        {contactLink("φόρμα επικοινωνίας")}.
                    </p>
                    <p className="text-sm text-primary/60">
                        Τελευταία ενημέρωση: 24 Δεκεμβρίου 2026
                    </p>
                </div>
                <div className={cardClass}>
                    <h4 className={headingClass}>Αρχεία καταγραφής του διακομιστή</h4>
                    <p className="mb-2">
                        Ο διακομιστής μας, στην Ευρωπαϊκή Ένωση, καταγράφει κάθε αίτημα: τη
                        διεύθυνση IP σας, την ώρα, τη σελίδα ή το αρχείο που ζητήθηκε, την απάντηση,
                        τον τύπο του προγράμματος περιήγησης (user agent), τη σελίδα προέλευσης και
                        την προτιμώμενη γλώσσα. Από τη διεύθυνση IP βρίσκουμε τη χώρα και τον πάροχο
                        δικτύου, στον δικό μας διακομιστή.
                    </p>
                    <p className="mb-2">
                        Χρησιμοποιούμε αυτά τα αρχεία για την ασφάλεια και τη λειτουργία της
                        ιστοσελίδας, και για να μετράμε τις επισκέψεις ξεχωρίζοντας τους ανθρώπους
                        από την αυτόματη κίνηση (μηχανές αναζήτησης, bots).
                    </p>
                    <p>
                        Τα αρχεία διαγράφονται μετά από <span className="font-bold">21 ημέρες</span>
                        . Κρατάμε μόνο συνολικούς αριθμούς, χωρίς διεύθυνση IP ή στοιχεία
                        προγράμματος περιήγησης, για έως 13 μήνες.
                    </p>
                </div>
                <div className={cardClass}>
                    <h4 className={headingClass}>Στατιστικά επισκεψιμότητας (Umami)</h4>
                    <p className="mb-2">
                        Μετράμε ποιες σελίδες διαβάζονται με το{" "}
                        <ExternalLink href="https://umami.is">Umami</ExternalLink>, που λειτουργεί
                        στον δικό μας διακομιστή. Δεν χρησιμοποιεί{" "}
                        <span className="font-bold">cookies ούτε τοπική αποθήκευση</span>.
                        Καταγράφει τις σελίδες που προβάλλονται, την ιστοσελίδα προέλευσης, το
                        πρόγραμμα περιήγησης, το λειτουργικό σύστημα και τον τύπο συσκευής, τη χώρα,
                        την περιφέρεια και την πόλη όπως προκύπτουν από τη διεύθυνση IP, καθώς και
                        τα κλικ στο μενού και στις κάρτες σταθμών και πόλεων.
                    </p>
                    <p>
                        Η διεύθυνση IP σας δεν αποθηκεύεται. Χρησιμοποιείται μόνο για τον εντοπισμό
                        της τοποθεσίας και, μαζί με το πρόγραμμα περιήγησης, για έναν ανώνυμο κωδικό
                        επισκέπτη που αλλάζει κάθε μήνα. Δεν μπορούμε να σας αναγνωρίσουμε από αυτά
                        τα δεδομένα.
                    </p>
                </div>
                <div className={cardClass}>
                    <h4 className={headingClass}>Φόρμα επικοινωνίας</h4>
                    <p className="mb-2">
                        Όταν μας στέλνετε μήνυμα, αποθηκεύουμε το όνομα, το email και το μήνυμά σας
                        στον δικό μας διακομιστή. Τα χρησιμοποιούμε μόνο για να εξετάσουμε το αίτημά
                        σας και να σας απαντήσουμε, και τα διαγράφουμε μόλις{" "}
                        <span className="font-bold">ολοκληρωθεί</span>.
                    </p>
                    <p>
                        Όταν ανοίγετε τη φόρμα, φορτώνεται το{" "}
                        <ExternalLink href="https://www.cloudflare.com/turnstile-privacy-policy/">
                            Cloudflare Turnstile
                        </ExternalLink>
                        , που την προστατεύει από ανεπιθύμητα μηνύματα. Η Cloudflare λαμβάνει τη
                        διεύθυνση IP σας και στοιχεία του προγράμματος περιήγησης, σύμφωνα με τη
                        δική της πολιτική απορρήτου.
                    </p>
                </div>
                <div className={cardClass}>
                    <h4 className={headingClass}>Cookies</h4>
                    <ul className="flex list-disc flex-col gap-1 pl-5">
                        <li>
                            <span className="font-bold">i18next</span>: θυμάται τη γλώσσα σας.
                        </li>
                    </ul>
                </div>
                <div className={cardClass}>
                    <h4 className={headingClass}>Χάρτες</h4>
                    <p>
                        Τα πλακίδια των χαρτών φορτώνονται απευθείας από το{" "}
                        <ExternalLink href="https://www.maptiler.com/privacy-policy/">
                            MapTiler
                        </ExternalLink>{" "}
                        και το{" "}
                        <ExternalLink href="https://www.mapbox.com/legal/privacy">
                            Mapbox
                        </ExternalLink>
                        . Όταν ανοίγετε έναν χάρτη, λαμβάνουν τη διεύθυνση IP σας και στοιχεία του
                        προγράμματος περιήγησης, σύμφωνα με τις δικές τους πολιτικές απορρήτου.
                    </p>
                </div>
                <div className={cardClass}>
                    <h4 className={headingClass}>Τα δικαιώματά σας</h4>
                    <p className="mb-2">
                        Σύμφωνα με τον ΓΚΠΔ μπορείτε να ζητήσετε πρόσβαση, διόρθωση ή διαγραφή των
                        δεδομένων σας, περιορισμό της χρήσης τους ή να αντιταχθείτε σε αυτή. Γράψτε
                        μας μέσω της {contactLink("φόρμας επικοινωνίας")}. Για τα αρχεία καταγραφής,
                        αναφέρετε τη διεύθυνση IP σας και την ώρα της επίσκεψης, καθώς δεν έχουμε
                        άλλο τρόπο να βρούμε τις εγγραφές σας.
                    </p>
                </div>
            </div>
        </div>
    </main>
);

export default async function Privacy(props: PrivacyParams) {
    const { lng } = await props.params;
    const { t } = await getT("pages");
    const contact = await getContactTranslations(lng);
    const contactLink: RenderContactLink = (label) => (
        <ContactDialog lng={lng} copy={contact.dialog} triggerClassName={`${linkClass} underline`}>
            {label}
        </ContactDialog>
    );
    const breadcrumbSchema = buildBreadcrumbSchema([
        { name: t("breadcrumbs.home"), url: `/${lng}` },
        { name: t("breadcrumbs.privacy"), url: `/${lng}/privacy` },
    ]);

    return (
        <>
            <JsonLd data={breadcrumbSchema} />
            {lng === "el" ? renderGreekVersion(contactLink) : renderEnglishVersion(contactLink)}
        </>
    );
}
