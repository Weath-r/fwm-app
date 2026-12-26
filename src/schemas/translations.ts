import { z } from "zod";

export const TranslationsSchema = z.array(
    z.object({ languages_code: z.string(), name: z.string() })
);
