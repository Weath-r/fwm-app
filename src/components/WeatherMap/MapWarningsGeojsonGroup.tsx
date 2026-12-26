import { GroupedWarnings } from "@/types";
import BaseGeoJSON from "../BaseComponents/BaseGeoJSON";
import { FeatureGroup } from "react-leaflet";
import { useMap } from "react-leaflet/hooks";
import { useRef, useEffect, useMemo } from "react";
import { FeatureGroup as LeafletFeatureGroup } from "leaflet";

type GeoJsonGroupTypes = {
    groupedWarnings: GroupedWarnings[];
};
export default function MapWarningsGeojsonGroup(props: GeoJsonGroupTypes) {
    const featureGroupRef = useRef<LeafletFeatureGroup>(null);
    const map = useMap();

    const { groupedWarnings } = props;
    const paneNames = useMemo(
        () => groupedWarnings.map((_, index) => `warningGroup_${index}`),
        [groupedWarnings]
    );

    useEffect(() => {
        if (!map) return;

        paneNames.forEach((PANE, index) => {
            if (!map.getPane(PANE)) {
                map.createPane(PANE);
            }

            const mapPane = map.getPane(PANE);
            if (mapPane) {
                mapPane.style.zIndex = `${1 + index}`;
            }
        });
    }, [map, paneNames]);

    return (
        <FeatureGroup ref={featureGroupRef}>
            {groupedWarnings.map(
                (elem, index) =>
                    elem.geojson && (
                        <BaseGeoJSON
                            key={elem.assetName}
                            assetId={elem.geojson}
                            fillColor={elem.warningLevel.color}
                            pane={paneNames[index]}
                        ></BaseGeoJSON>
                    )
            )}
        </FeatureGroup>
    );
}
