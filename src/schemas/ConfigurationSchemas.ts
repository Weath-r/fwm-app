import { z } from "zod";
import { jsonColumn } from "@/schemas/directusFields";

export const ConfigurationSchema = z.object({
    value: z.string().min(1),
    config: jsonColumn(z.any()),
});
