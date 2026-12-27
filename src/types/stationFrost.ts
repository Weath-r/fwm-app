import type { z } from "zod";
import type { StationFrostSchema } from "@/schemas/Stations";

export type StationFrostRecord = z.infer<typeof StationFrostSchema>;

export type FrostNight = {
    kind: "ground" | "possible" | "frost" | "strong" | "veryStrong";
    when: "ongoing" | "tonight" | "later";
    weekday: string;
    from: string;
    to: string;
};
