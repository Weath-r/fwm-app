import {
    FTHIOTIDA_FORECASTS_FLAG,
    isFthiotidaEmbedEnabled,
    isFthiotidaForecastsEnabled,
} from "../featureFlag";

describe("isFthiotidaForecastsEnabled", () => {
    it("is enabled only when the flag's enable is true", () => {
        expect(isFthiotidaForecastsEnabled({ [FTHIOTIDA_FORECASTS_FLAG]: { enable: true } })).toBe(
            true
        );
    });

    it.each([
        ["disabled", { [FTHIOTIDA_FORECASTS_FLAG]: { enable: false } }],
        ["missing", {}],
        ["without enable", { [FTHIOTIDA_FORECASTS_FLAG]: {} }],
        ["null config", { [FTHIOTIDA_FORECASTS_FLAG]: null }],
        ["truthy but not true", { [FTHIOTIDA_FORECASTS_FLAG]: { enable: "true" } }],
    ])("is disabled when the flag is %s", (_label, featureFlags) => {
        expect(isFthiotidaForecastsEnabled(featureFlags)).toBe(false);
    });
});

describe("isFthiotidaEmbedEnabled", () => {
    it("is enabled only when embeded is true, whatever the homepage switch says", () => {
        expect(
            isFthiotidaEmbedEnabled({
                [FTHIOTIDA_FORECASTS_FLAG]: { enable: false, embeded: true },
            })
        ).toBe(true);
    });

    it.each([
        ["off", { [FTHIOTIDA_FORECASTS_FLAG]: { enable: true, embeded: false } }],
        ["missing", { [FTHIOTIDA_FORECASTS_FLAG]: { enable: true } }],
        ["truthy but not true", { [FTHIOTIDA_FORECASTS_FLAG]: { embeded: "true" } }],
        ["without the flag", {}],
    ])("is disabled when embeded is %s", (_label, featureFlags) => {
        expect(isFthiotidaEmbedEnabled(featureFlags)).toBe(false);
    });
});
