import { AirQualityCategory, UVCategory } from "@/types/";

export const TemperatureColorList = [
    "#8B007A", // -20
    "#8A007B", // -19
    "#88007C", // -18
    "#87007E", // -17
    "#86007F", // -16
    "#850081", // -15
    "#840083", // -14
    "#74008D", // -13
    "#650097", // -12
    "#5500A1", // -11
    "#4600AC", // -10
    "#3600B6", // -9
    "#2700C0", // -8
    "#1700CA", // -7
    "#0800D4", // -6
    "#0000DE", // -5
    "#0000E8", // -4
    "#1A00FF", // -3
    "#2B33FF", // -2
    "#3D66FF", // -1
    "#4F99FF", // 0
    "#61CCFF", // 1
    "#73FFFF", // 2
    "#85FFCC", // 3
    "#97FF99", // 4
    "#89FF66", // 5
    "#A0FF99", // 6
    "#90EE90", // 7
    "#8FEE85", // 8
    "#8EEE7A", // 9
    "#8DEE6F", // 10
    "#8CEE64", // 11
    "#8BEE59", // 12
    "#8AEE4E", // 13
    "#89EE43", // 14
    "#88EE38", // 15
    "#A5ED46", // 16
    "#B6EF3F", // 17
    "#C7F238", // 18
    "#D8F531", // 19
    "#E9F82A", // 20
    "#FAFB23", // 21
    "#FFFA1C", // 22
    "#FFEF15", // 23
    "#FFE40E", // 24
    "#FFD907", // 25
    "#FFCD00", // 26
    "#FFC100", // 27
    "#FFB500", // 28
    "#FFA900", // 29
    "#FF9D00", // 30
    "#FF9100", // 31
    "#FF8500", // 32
    "#FF7900", // 33
    "#FF6D00", // 34
    "#FF6100", // 35
    "#FF5600", // 36
    "#FF4B00", // 37
    "#FF4000", // 38
    "#FF3500", // 39
    "#FF2A00", // 40
    "#FF1F00", // 41
    "#FF1400", // 42
    "#FF0900", // 43
    "#FF0000", // 44
    "#E60000", // 45
];

// Dark on purpose: the lines must stay visible over every temperature colour on the map.
export const WindColorList = [
    "#0F2C3E", // 0-5 km/h
    "#0A2860", // 5-16
    "#2C1264", // 16-27
    "#54074F", // 27-38
    "#66062A", // 38-49
    "#730000", // 49+
];

export const UVColorList = {
    [UVCategory.low]: "#3DB36A",
    [UVCategory.moderate]: "#E0A800",
    [UVCategory.high]: "#F0782E",
    [UVCategory.veryHigh]: "#E0414F",
    [UVCategory.extreme]: "#8E5BD0",
    [UVCategory.night]: "#f5f0ed",
};

export const AirQualityColorList = {
    [AirQualityCategory.good]: "#3DB36A",
    [AirQualityCategory.fair]: "#7FB800",
    [AirQualityCategory.moderate]: "#E0A800",
    [AirQualityCategory.poor]: "#F0782E",
    [AirQualityCategory.veryPoor]: "#E0414F",
    [AirQualityCategory.extremelyPoor]: "#8E5BD0",
};
