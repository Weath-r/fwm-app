import { useState } from "react";
import type { DayKind } from "./DayToggle";
import type { FthiotidaDay } from "./FthiotidaSectionView";

export const useSelectedDay = (today: FthiotidaDay | null, tomorrow: FthiotidaDay | null) => {
    const [selectedDay, setSelectedDay] = useState<DayKind>(tomorrow ? "tomorrow" : "today");
    const dayKind: DayKind =
        (selectedDay === "tomorrow" && tomorrow) || !today ? "tomorrow" : "today";
    return {
        dayKind,
        current: dayKind === "tomorrow" ? tomorrow : today,
        setSelectedDay,
    };
};
