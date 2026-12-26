import { fetchStationPageData } from "../fetchStationPageData";
import { DataService } from "@/services/DataService";
import { fetchMonthReadings } from "@/services/readings";
import { getClimatologyData } from "@/services/getClimatologyData";
import { getStationConditions } from "@/services/getStationConditions";

jest.mock("@/services/DataService");
jest.mock("@/services/readings");
jest.mock("@/services/getClimatologyData");
jest.mock("@/services/getStationConditions");

const conditions = { station: { climatology_location_id: 4 }, reading: { temperature: 20 } };
const monthReadings = [{ temperature: 20 }];
const historicalData = [{ year: 2024, month: 1 }];
const climateData = [{ mean_temperature: 12 }];

const mockDataService = {
    fetchStationHistoricalData: jest.fn(),
};

describe("fetchStationPageData", () => {
    let consoleError: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        consoleError = jest.spyOn(console, "error").mockImplementation(() => undefined);
        (DataService as jest.Mock).mockImplementation(() => mockDataService);
        (getStationConditions as jest.Mock).mockResolvedValue(conditions);
        (getClimatologyData as jest.Mock).mockResolvedValue(climateData);
        (fetchMonthReadings as jest.Mock).mockResolvedValue(monthReadings);
        mockDataService.fetchStationHistoricalData.mockResolvedValue(historicalData);
    });

    afterEach(() => consoleError.mockRestore());

    it("adds the station history to its conditions", async () => {
        expect(await fetchStationPageData("en", 14)).toEqual({
            conditions,
            monthReadings,
            historicalData,
            climateData,
        });
        expect(getStationConditions).toHaveBeenCalledWith("en", 14, true);
        expect(getClimatologyData).toHaveBeenCalledWith(4);
    });

    it("is unavailable when the station is offline", async () => {
        (getStationConditions as jest.Mock).mockResolvedValue(null);

        expect(await fetchStationPageData("en", 14)).toBeNull();
        expect(getClimatologyData).not.toHaveBeenCalled();
    });

    it.each([
        ["monthReadings", fetchMonthReadings as jest.Mock],
        ["historicalData", mockDataService.fetchStationHistoricalData],
        ["climateData", getClimatologyData as jest.Mock],
    ])("empties only %s when its request fails", async (section, request) => {
        request.mockRejectedValue(new Error("offline"));

        expect(await fetchStationPageData("en", 14)).toEqual({
            conditions,
            monthReadings,
            historicalData,
            climateData,
            [section]: [],
        });
        expect(consoleError).toHaveBeenCalledTimes(1);
    });
});
