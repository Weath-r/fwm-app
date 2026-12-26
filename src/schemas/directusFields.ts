import { z } from "zod";

// Marks a column that stores JSON, so its contents are not requested as related fields.
export const jsonColumn = <Schema extends z.ZodType>(schema: Schema): Schema =>
    schema.meta({ jsonColumn: true });

export const directusFieldsFromSchema = (schema: z.ZodType): string[] => {
    if (schema.meta()?.jsonColumn) {
        return [];
    }
    if (schema instanceof z.ZodNullable || schema instanceof z.ZodOptional) {
        return directusFieldsFromSchema(schema.unwrap() as z.ZodType);
    }
    if (schema instanceof z.ZodPipe) {
        return directusFieldsFromSchema(schema.in as z.ZodType);
    }
    if (schema instanceof z.ZodArray) {
        return directusFieldsFromSchema(schema.element as z.ZodType);
    }
    if (!(schema instanceof z.ZodObject)) {
        return [];
    }
    return Object.entries(schema.shape as Record<string, z.ZodType>).flatMap(([name, column]) => {
        const nestedFields = directusFieldsFromSchema(column);
        return nestedFields.length > 0 ? nestedFields.map((field) => `${name}.${field}`) : [name];
    });
};
