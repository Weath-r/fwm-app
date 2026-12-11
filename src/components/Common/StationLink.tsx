import Link from "next/link";

type StationLinkProp = {
    pageName: string;
    stationId: number;
    urlSegment: string;
    className?: string;
    children?: React.ReactNode;
    lang: string;
    paramsQuery?: Record<string, string>[];
    onBeforeNavigate?: () => void;
};

export default function StationsLink(props: Readonly<StationLinkProp>) {
    const {
        pageName = "station",
        stationId,
        urlSegment,
        children,
        className = "",
        lang,
        paramsQuery = [],
        onBeforeNavigate,
    } = props;
    let url = `/${lang}/${pageName}/${stationId}/${urlSegment}`;

    if (paramsQuery.length > 0) {
        const allParams = paramsQuery
            .map((paramObj) =>
                Object.entries(paramObj)
                    .map(
                        ([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
                    )
                    .join("&")
            )
            .join("&");
        url += `?${allParams}`;
    }

    return (
        <Link className={className} href={url} onClick={() => onBeforeNavigate?.()}>
            {children}
        </Link>
    );
}
