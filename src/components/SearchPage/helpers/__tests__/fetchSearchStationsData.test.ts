import { fetchSearchStationsData } from "../fetchSearchStationsData";
import { getLatestReadings } from "@/services/getLatestReadings";

jest.mock("@/services/getLatestReadings", () => ({ getLatestReadings: jest.fn() }));

const createRecord = (translations: { languages_code: string; name: string }[]) => ({
    temperature: 12.4,
    windspd: 8,
    winddir: 270,
    weather_condition_icon: "cloud-icon",
    weather_station_id: {
        id: 7,
        name: "Lamia default",
        translations,
        prefecture_id: {
            label: "fthiotida",
            translations: [
                { languages_code: "el", name: "Φθιώτιδα" },
                { languages_code: "en", name: "Fthiotida" },
            ],
        },
    },
});

describe("fetchSearchStationsData", () => {
    it("returns both languages for each station", async () => {
        (getLatestReadings as jest.Mock).mockResolvedValue([
            createRecord([
                { languages_code: "el", name: "Λαμία" },
                { languages_code: "en", name: "Lamia" },
            ]),
        ]);

        expect(await fetchSearchStationsData()).toEqual([
            {
                id: 7,
                temperature: 12.4,
                windSpeed: 8,
                windDirection: 270,
                weatherConditionIcon: "cloud-icon",
                name_el: "Λαμία",
                name_en: "Lamia",
                prefecture_el: "Φθιώτιδα",
                prefecture_en: "Fthiotida",
            },
        ]);
    });

    it("falls back to the default name when a translation is missing", async () => {
        (getLatestReadings as jest.Mock).mockResolvedValue([
            createRecord([{ languages_code: "el", name: "Λαμία" }]),
        ]);

        const [station] = await fetchSearchStationsData();

        expect(station.name_el).toBe("Λαμία");
        expect(station.name_en).toBe("Lamia default");
    });

    it("returns no stations when readings are unavailable", async () => {
        (getLatestReadings as jest.Mock).mockRejectedValue(new Error("offline"));

        expect(await fetchSearchStationsData()).toEqual([]);
    });
});
