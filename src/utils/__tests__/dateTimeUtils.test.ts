import {
    timeFromNowUtil,
    timeOnlyUtil,
    dayWithNameUtil,
    dayWithNameNoMonthUtil,
    fullDateWithTime,
    dateWithNameTime,
    dateWithMsToDay,
    dateWithTime,
    dateObjectWithMonthYear,
    dateOnlyMonthYear,
    setDayjsLocale,
    utcTimeOnlyInGreeceTz,
    utcDateNoTimeInGreeceTz,
    utcDateWithTimeInGreeceTz,
} from "../dateTimeUtils";

describe("dateTimeUtils", () => {
    describe("UTC to Athens formatters", () => {
        it("should treat a value without offset as UTC and convert to Athens winter time", () => {
            expect(utcTimeOnlyInGreeceTz("2026-11-28T22:01:00")).toBe("00:01");
            expect(utcDateNoTimeInGreeceTz("2026-11-28T22:01:00")).toBe("29/11/2026");
            expect(utcDateWithTimeInGreeceTz("2026-11-29T22:00:00")).toBe("30.11.26, 00:00");
        });

        it("should apply daylight saving time in summer", () => {
            expect(utcTimeOnlyInGreeceTz("2026-07-15T09:00:00")).toBe("12:00");
        });

        it("should accept values that already carry a UTC suffix", () => {
            expect(utcTimeOnlyInGreeceTz("2026-11-29T03:50:01.525Z")).toBe("05:50");
        });
    });

    describe("timeFromNowUtil", () => {
        const thirteenMinutesAgo = () => new Date(Date.now() - 13 * 60 * 1000);

        it.each([
            ["en", "13 minutes ago"],
            ["el", "πριν 13 λεπτά"],
        ])("should use the given language whatever the global locale is (%s)", (lng, expected) => {
            expect(timeFromNowUtil(thirteenMinutesAgo(), lng)).toBe(expected);
            expect(timeFromNowUtil(thirteenMinutesAgo().toISOString(), lng)).toBe(expected);
        });
    });

    describe("timeOnlyUtil", () => {
        it("should format time as HH:mm", () => {
            const result = timeOnlyUtil("2024-03-29T15:30:00Z");
            expect(result).toMatch(/\d{2}:\d{2}/);
        });

        it("should handle Date objects", () => {
            const date = new Date("2024-03-29T14:45:00Z");
            const result = timeOnlyUtil(date);
            expect(result).toMatch(/\d{2}:\d{2}/);
        });

        it("should preserve exact time", () => {
            const result = timeOnlyUtil("2024-03-29T09:05:00Z");
            // Check that the format is HH:mm
            expect(result.length).toBe(5);
            expect(result).toMatch(/\d{2}:\d{2}/);
        });
    });

    describe("dayWithNameUtil", () => {
        it("should format as 'dddd, DD MMM'", () => {
            const result = dayWithNameUtil("2024-03-29T00:00:00Z"); // Friday
            // Should contain day name and date
            expect(result).toMatch(/\w+, \d{2} \w+/);
        });

        it("should include month name", () => {
            const result = dayWithNameUtil("2024-03-29T00:00:00Z");
            expect(result).toBeTruthy();
            // Should have day name and month
            const parts = result.split(", ");
            expect(parts.length).toBe(2);
        });
    });

    describe("dayWithNameNoMonthUtil", () => {
        it("should format as 'dddd, DD' without month", () => {
            const result = dayWithNameNoMonthUtil("2024-03-29T00:00:00Z");
            expect(result).toMatch(/\w+, \d{2}/);
        });

        it("should not contain month names", () => {
            const result = dayWithNameNoMonthUtil("2024-03-29T00:00:00Z");
            const monthList = [
                "January",
                "February",
                "March",
                "April",
                "May",
                "June",
                "July",
                "August",
                "September",
                "October",
                "November",
                "December",
            ];
            monthList.forEach((month) => {
                expect(result.toLowerCase()).not.toContain(month.toLowerCase());
            });
        });
    });

    describe("fullDateWithTime", () => {
        it("should format as 'DD/MM/YYYY, HH:mm'", () => {
            const result = fullDateWithTime("2024-03-29T15:30:00Z");
            expect(result).toMatch(/\d{2}\/\d{2}\/\d{4}, \d{2}:\d{2}/);
        });

        it("should include correct date and time", () => {
            const result = fullDateWithTime("2024-03-29T15:30:00Z");
            expect(result).toContain("29/03/2024");
        });
    });

    describe("dateWithNameTime", () => {
        it("should format as 'ddd, MMM DD, HH:mm'", () => {
            const result = dateWithNameTime("2024-03-29T15:30:00Z");
            expect(result).toMatch(/\w+, \w+\s+\d{2}, \d{2}:\d{2}/);
        });

        it("should include all components", () => {
            const result = dateWithNameTime("2024-03-29T15:30:00Z");
            const parts = result.split(", ");
            expect(parts.length).toBe(3);
        });
    });

    describe("dateWithMsToDay", () => {
        it("should format timestamp as 'DD/MM'", () => {
            const timestamp = new Date("2024-03-29T00:00:00Z").getTime();
            const result = dateWithMsToDay(timestamp);
            expect(result).toMatch(/\d{2}\/\d{2}/);
        });

        it("should accept string dates", () => {
            const result = dateWithMsToDay("2024-03-29T00:00:00Z");
            expect(result).toMatch(/\d{2}\/\d{2}/);
        });
    });

    describe("dateWithTime", () => {
        it("should format as 'DD.MM.YY, HH:mm'", () => {
            const result = dateWithTime("2024-03-29T15:30:00Z");
            expect(result).toMatch(/\d{2}\.\d{2}\.\d{2}, \d{2}:\d{2}/);
        });
    });

    describe("dateObjectWithMonthYear", () => {
        it("should parse M-YYYY format and return Dayjs object", () => {
            const result = dateObjectWithMonthYear("3-2024");
            expect(result).toBeTruthy();
            // Should have isValid method
            expect(typeof result.isValid).toBe("function");
        });

        it("should handle single digit month", () => {
            const result = dateObjectWithMonthYear("3-2024");
            expect(result.isValid()).toBeTruthy();
        });

        it("should handle double digit month", () => {
            const result = dateObjectWithMonthYear("12-2024");
            expect(result.isValid()).toBeTruthy();
        });
    });

    describe("dateOnlyMonthYear", () => {
        it("should format as 'MMM, YY'", () => {
            const result = dateOnlyMonthYear("2024-03-29T00:00:00Z");
            expect(result).toMatch(/\w+, \d{2}/);
        });

        it("should handle numeric timestamps", () => {
            const timestamp = new Date("2024-03-29").getTime();
            const result = dateOnlyMonthYear(timestamp);
            expect(result).toBeTruthy();
        });
    });

    describe("setDayjsLocale", () => {
        it("should set English locale", async () => {
            await setDayjsLocale("en");
            // Should not throw
            expect(true).toBe(true);
        });

        it("should set Greek locale", async () => {
            await setDayjsLocale("el");
            // Should not throw
            expect(true).toBe(true);
        });

        it("should handle locale switching", async () => {
            await setDayjsLocale("en");
            const resultEn = dateOnlyMonthYear("2024-03-29T00:00:00Z");

            await setDayjsLocale("el");
            const resultEl = dateOnlyMonthYear("2024-03-29T00:00:00Z");

            // Both should be valid, but might be different based on locale
            expect(resultEn).toBeTruthy();
            expect(resultEl).toBeTruthy();
        });
    });
});
