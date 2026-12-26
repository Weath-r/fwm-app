import { ForecastStructure, GraphVariablesSuffixes } from "@/types";

export type StationPageCombinedGraph = {
    name: string;
    type: "area" | "spline" | "column";
    data: {
        x: number;
        y: number | null;
    }[];
    yAxis?: number;
    zones?: any;
    tooltip: {
        valueSuffix: GraphVariablesSuffixes;
    };
};

export type StationPageForecastData = {
    forecast: ForecastStructure | null;
    station: string;
};
