import type { z } from "zod";
import type { ClimatologySchema } from "@/schemas/Stations";

export type ClimateWeatherData = z.infer<typeof ClimatologySchema>;
