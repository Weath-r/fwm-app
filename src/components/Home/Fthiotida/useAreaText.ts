import { useCallback } from "react";
import { useT } from "@/i18n/client";
import type { DioramaArea } from "@/helpers/fthiotida/sectionModel";

export const useAreaText = () => {
    const { t } = useT("fthiotida");
    const areaName = useCallback((translationKey: string) => t(`areas.${translationKey}`), [t]);
    const areaLabel = useCallback(
        (area: DioramaArea) =>
            area.high === undefined || area.low === undefined
                ? areaName(area.translationKey)
                : t("areaLabel", {
                      name: areaName(area.translationKey),
                      high: area.high,
                      low: area.low,
                  }),
        [areaName, t]
    );
    return { areaName, areaLabel };
};
