import * as d3 from "d3";
import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import { useMap } from "react-leaflet/hooks";
import {
    currentForecastHour,
    heightEffect,
    parseForecastHours,
    resampleGrid,
    stationErrorGrid,
    stationForecastErrors,
    temperatureGrid,
} from "@/helpers/weatherMapForecast";
import { DataService } from "@/services/DataService";
import { getTerrainHeights } from "@/services/getTerrainHeights";
import { TemperatureColorList } from "@/constants/Colors";
import { useForecastLayerStore } from "@/stores/forecastLayerStore";
import { TerrainHeights, WeatherDataResponse } from "@/types";

const BBOX = {
    topLatitude: 42,
    bottomLatitude: 34,
    leftLongitude: 19,
    rightLongitude: 28,
};

const PIXELS_PER_DEGREE = 100;
const STATION_ERROR_AREA = {
    south: BBOX.bottomLatitude,
    west: BBOX.leftLongitude,
    step: 0.1,
    columns: 91,
    rows: 81,
};
const MIN_TEMP = -20;
const MAX_TEMP = 46;
const LAYER_OPACITY = 0.4;
const ONE_HOUR_MS = 3_600_000;
const LOADING_WAIT_MS = 4_000;

const TERRAIN_CREDIT =
    "Terrain: SRTM and GMTED2010 courtesy of the U.S. Geological Survey, ETOPO1 by NOAA";

const COLOR_STEPS = 1024;
const temperatureColors = d3
    .quantize(d3.piecewise(d3.interpolateRgb, TemperatureColorList), COLOR_STEPS)
    .map((color) => d3.rgb(color));

// Rows are evenly spaced on the map's projection, not in degrees, so places line up.
const createPixelCoordinates = (southernEdge: number) => {
    const projectLatitude = (lat: number) => Math.asinh(Math.tan((lat * Math.PI) / 180));
    const top = projectLatitude(BBOX.topLatitude);
    const bottom = projectLatitude(southernEdge);
    const pixelSize = Math.PI / 180 / PIXELS_PER_DEGREE;
    const height = Math.round((top - bottom) / pixelSize);
    const width = (BBOX.rightLongitude - BBOX.leftLongitude) * PIXELS_PER_DEGREE;

    return {
        southernEdge,
        lats: d3.range(height).map((row) => {
            const projected = top - ((row + 0.5) * (top - bottom)) / height;
            return (Math.atan(Math.sinh(projected)) * 180) / Math.PI;
        }),
        lngs: d3
            .range(width)
            .map((column) => BBOX.leftLongitude + (column + 0.5) / PIXELS_PER_DEGREE),
    };
};

const paintTemperatures = (
    canvas: HTMLCanvasElement,
    temperatures: Float32Array,
    adjustment: Float32Array
) => {
    const context = canvas.getContext("2d");
    if (!context) return;

    const image = context.createImageData(canvas.width, canvas.height);
    for (let pixel = 0; pixel < temperatures.length; pixel++) {
        const temperature = temperatures[pixel] + adjustment[pixel];
        if (Number.isNaN(temperature)) continue;

        const position = (temperature - MIN_TEMP) / (MAX_TEMP - MIN_TEMP);
        const colorIndex = Math.round(Math.min(1, Math.max(0, position)) * (COLOR_STEPS - 1));
        const { r: red, g: green, b: blue } = temperatureColors[colorIndex];
        image.data[pixel * 4] = red;
        image.data[pixel * 4 + 1] = green;
        image.data[pixel * 4 + 2] = blue;
        image.data[pixel * 4 + 3] = 255;
    }
    context.putImageData(image, 0, 0);
};

export default function TemperatureLayer() {
    const { forecastData, activeForecastHour } = useForecastLayerStore();
    const map = useMap();
    const [latestRecords, setLatestRecords] = useState<WeatherDataResponse[] | null>(null);
    const [terrainHeights, setTerrainHeights] = useState<TerrainHeights | "missing" | null>(null);

    useEffect(() => {
        const drawWithoutReadings = () => setLatestRecords((prev) => prev ?? []);
        const drawWithoutHeights = () => setTerrainHeights((prev) => prev ?? "missing");
        const waitLimit = setTimeout(() => {
            drawWithoutReadings();
            drawWithoutHeights();
        }, LOADING_WAIT_MS);

        new DataService()
            .fetchWeatherStationsWithData()
            .then(setLatestRecords)
            .catch((error) => {
                console.error("Station readings unavailable for the temperature layer:", error);
                drawWithoutReadings();
            });
        getTerrainHeights()
            .then(setTerrainHeights)
            .catch((error) => {
                console.error("Terrain heights unavailable for the temperature layer:", error);
                drawWithoutHeights();
            });

        return () => clearTimeout(waitLimit);
    }, []);

    const activeGrid = useMemo(
        () =>
            forecastData && activeForecastHour
                ? temperatureGrid(forecastData[activeForecastHour][0])
                : null,
        [forecastData, activeForecastHour]
    );

    const gridSouth = activeGrid?.south ?? null;
    const pixelCoordinates = useMemo(
        () =>
            gridSouth === null
                ? null
                : createPixelCoordinates(Math.max(BBOX.bottomLatitude, gridSouth)),
        [gridSouth]
    );

    const adjustment = useMemo(() => {
        if (!pixelCoordinates || !latestRecords || !terrainHeights) return null;

        const { lats, lngs } = pixelCoordinates;
        const heights = terrainHeights === "missing" ? null : terrainHeights;
        const pixelAdjustment = heights
            ? heightEffect(heights, lats, lngs)
            : new Float32Array(lats.length * lngs.length);

        const now = new Date();
        const currentHour = currentForecastHour(parseForecastHours(forecastData), now);
        if (!currentHour || Math.abs(now.getTime() - currentHour.time) > ONE_HOUR_MS) {
            return pixelAdjustment;
        }

        const currentGrid = temperatureGrid(forecastData[currentHour.key][0]);
        const errors = stationForecastErrors(
            latestRecords,
            (lat, lng) =>
                resampleGrid(currentGrid, [lat], [lng])[0] +
                (heights ? heightEffect(heights, [lat], [lng])[0] : 0)
        ).filter((station) => Number.isFinite(station.error));
        const pixelErrors = resampleGrid(stationErrorGrid(errors, STATION_ERROR_AREA), lats, lngs);
        return pixelAdjustment.map((effect, pixel) => effect - pixelErrors[pixel]);
    }, [pixelCoordinates, latestRecords, terrainHeights, forecastData]);

    const canvas = useMemo(() => {
        if (!pixelCoordinates) return null;

        const element = document.createElement("canvas");
        element.width = pixelCoordinates.lngs.length;
        element.height = pixelCoordinates.lats.length;
        return element;
    }, [pixelCoordinates]);

    const isReady = adjustment !== null;
    useEffect(() => {
        if (!canvas || !pixelCoordinates || !isReady) return;

        // SVGOverlay places any supplied element on the map, so it also works for a canvas.
        const overlay = L.svgOverlay(
            canvas as unknown as SVGElement,
            [
                [pixelCoordinates.southernEdge, BBOX.leftLongitude],
                [BBOX.topLatitude, BBOX.rightLongitude],
            ],
            { opacity: LAYER_OPACITY, interactive: false, attribution: TERRAIN_CREDIT }
        ).addTo(map);
        return () => {
            overlay.remove();
        };
    }, [canvas, pixelCoordinates, isReady, map]);

    useEffect(() => {
        if (!canvas || !pixelCoordinates || !activeGrid || !adjustment) return;

        const { lats, lngs } = pixelCoordinates;
        paintTemperatures(canvas, resampleGrid(activeGrid, lats, lngs), adjustment);
    }, [canvas, pixelCoordinates, activeGrid, adjustment]);

    return null;
}
