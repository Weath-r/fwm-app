type StationNameSource = {
    name: string;
    translations?: { languages_code: string; name: string }[] | null;
};

const CANONICAL_NAME_LANGUAGE = "en";

const toUrlSegment = (stationName: string): string => stationName.replaceAll(" ", "_");

const decodeUrlSegment = (segment: string): string | null => {
    try {
        return decodeURIComponent(segment);
    } catch {
        return null;
    }
};

const canonicalStationName = (station: StationNameSource): string =>
    station.translations?.find(
        (translation) => translation.languages_code === CANONICAL_NAME_LANGUAGE
    )?.name ?? station.name;

export const stationUrlSegment = (station: StationNameSource): string =>
    toUrlSegment(canonicalStationName(station));

export const isCanonicalStationUrlSegment = (
    segment: string,
    station: StationNameSource
): boolean => decodeUrlSegment(segment) === stationUrlSegment(station);

export const stationNameFromUrlSegment = (segment: string): string =>
    (decodeUrlSegment(segment) ?? segment).replaceAll("_", " ");
