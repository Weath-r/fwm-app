import { cache } from "react";
import { fetchLatestReadings } from "@/services/readings";

export const getLatestReadings = cache(fetchLatestReadings);
