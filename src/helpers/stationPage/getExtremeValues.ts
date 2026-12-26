import { MonthReading } from "@/types";
import { isWithinPastNDays, dateValueOf } from "@/utils/dateManipulation";
import dayjs from "@/utils/dateTimeUtils";

type filterWeatherDataLastNDaysParams = {
    weatherData: MonthReading[];
    numberOfDays: number;
    variable?: Exclude<keyof MonthReading, "date_created">;
};

export const filterWeatherDataLastNDays = ({
    weatherData,
    numberOfDays = 2,
}: filterWeatherDataLastNDaysParams) => {
    const result = weatherData.filter((data) =>
        isWithinPastNDays({ inputDate: data.date_created, numberOfDays })
    );
    return result;
};

export const extremeValuesLastNDaysPerVariable = ({
    weatherData,
    numberOfDays = 2,
    variable = "temperature",
}: filterWeatherDataLastNDaysParams) => {
    if (weatherData.length === 0) {
        return null;
    }
    const filteredData = filterWeatherDataLastNDays({ weatherData, numberOfDays });

    if (filteredData.length === 0) {
        return null;
    }

    const values = filteredData.map((data) => data[variable]).filter((value) => value !== null);

    if (values.length === 0) {
        return null;
    }

    const maxValue = Math.max(...values);
    const minValue = Math.min(...values);
    const meanValue = Math.floor((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
    return {
        maxValue,
        minValue,
        meanValue,
    };
};

export const calculateRainyDays = ({
    weatherData,
    numberOfDays = 2,
}: filterWeatherDataLastNDaysParams) => {
    if (weatherData.length === 0) {
        return null;
    }
    const filteredData = filterWeatherDataLastNDays({ weatherData, numberOfDays });

    if (filteredData.length === 0) {
        return null;
    }
    const rainyDays = new Set<string>();
    const values = filteredData
        .map((data) => {
            return {
                date: data.date_created,
                precipitation: data.percipitation,
            };
        })
        .filter((value) => (value.precipitation ?? 0) > 0);

    if (values.length === 0) {
        return null;
    }

    values.forEach((value) => {
        const date = dayjs.utc(value.date);
        rainyDays.add(date.format("YYYY-MM-DD"));
    });

    return {
        rainyDays: rainyDays.size,
    };
};

export const manipulateGraphDataLastNDays = ({
    weatherData,
    numberOfDays = 2,
    variable,
}: filterWeatherDataLastNDaysParams) => {
    if (weatherData.length === 0) {
        return null;
    }
    const filteredData = filterWeatherDataLastNDays({ weatherData, numberOfDays });

    if (filteredData.length === 0) {
        return null;
    }
    const graphData = filteredData
        .map((data) => {
            if (variable) {
                return [dateValueOf(data.date_created), data[variable] as number];
            }
        })
        .reverse();
    return graphData;
};
