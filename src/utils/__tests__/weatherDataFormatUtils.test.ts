import { getReversedCoordinates, buildStation } from "../weatherDataFormatUtils";
import { StationResponse } from "@/types";

describe("weatherDataFormatUtils", () => {
    describe("getReversedCoordinates", () => {
        it("should reverse latitude and longitude", () => {
            const coordinates: [number, number] = [39.0, 21.0]; // [lat, lon]
            const result = getReversedCoordinates(coordinates);

            expect(result).toEqual([21.0, 39.0]); // [lon, lat]
        });

        it("should handle negative coordinates", () => {
            const coordinates: [number, number] = [-33.5, 151.2]; // Sydney-like coords
            const result = getReversedCoordinates(coordinates);

            expect(result).toEqual([151.2, -33.5]);
        });

        it("should handle zero coordinates", () => {
            const coordinates: [number, number] = [0, 0]; // Null Island
            const result = getReversedCoordinates(coordinates);

            expect(result).toEqual([0, 0]);
        });

        it("should handle decimal coordinates", () => {
            const coordinates: [number, number] = [40.7128, -74.006]; // NYC
            const result = getReversedCoordinates(coordinates);

            expect(result).toEqual([-74.006, 40.7128]);
        });
    });

    describe("buildStation", () => {
        const station: StationResponse = {
            id: 1,
            name: "Lamia",
            location: { type: "Point", coordinates: [22.4, 38.9] },
            elevation: 50,
            translations: [{ languages_code: "el", name: "Λαμία" }],
            accuweather_location: {
                current_weather_description: "Sunny",
                weather_condition_icon: { asset: "sunny-asset" },
            },
        };

        it("should keep what the map shows", () => {
            expect(buildStation(station)).toEqual({
                id: 1,
                name: "Lamia",
                location: station.location,
                currentWeatherDescription: "Sunny",
                currentWeatherConditionIcon: "sunny-asset",
                translations: station.translations,
            });
        });

        it("should keep a station without a weather condition", () => {
            expect(buildStation({ ...station, accuweather_location: null })).toMatchObject({
                currentWeatherDescription: "",
                currentWeatherConditionIcon: "",
            });
        });

        it("should leave out a station without a location", () => {
            expect(buildStation({ ...station, location: null })).toBeNull();
        });
    });
});
