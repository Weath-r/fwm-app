import { z } from "zod";
import configuration from "@/app/appConfig";
import { directusFieldsFromSchema } from "@/schemas/directusFields";

export class DirectusError extends Error {
    constructor(
        message: string,
        public status?: number
    ) {
        super(message);
        // Required because the ES5 target breaks the prototype chain when
        // extending built-ins, which would make `instanceof` always false.
        Object.setPrototypeOf(this, DirectusError.prototype);
        this.name = "DirectusError";
    }
}

type FetchOptions = {
    filter?: Record<string, unknown>;
    sort?: string;
    limit?: number;
    page?: number;
    next?: NextFetchRequestConfig;
};

// Every request to Directus goes through here. Calls without `next` are uncached.
export const requestDirectus = async (
    endpoint: string,
    init?: Pick<RequestInit, "method" | "body"> & { next?: NextFetchRequestConfig }
): Promise<any> => {
    let response: Response;
    try {
        response = await fetch(`${configuration.baseUrl}${endpoint}`, {
            ...init,
            headers: { Accept: "application/json", "Content-Type": "application/json" },
        });
    } catch (error) {
        throw new DirectusError(`Request failed for ${endpoint}: ${error}`);
    }
    if (!response.ok) {
        throw new DirectusError(
            `Request failed for ${endpoint}: ${response.statusText}`,
            response.status
        );
    }

    return response.status === 204 ? null : response.json();
};

const describeIssues = (error: z.ZodError): string =>
    error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ");

export const fetchRows = async <Schema extends z.ZodType>(
    endpoint: string,
    schema: Schema,
    { filter, sort, limit = -1, page, next }: FetchOptions = {}
): Promise<z.infer<Schema>[]> => {
    const query = new URLSearchParams({
        fields: directusFieldsFromSchema(schema).join(","),
        limit: String(limit),
        ...(filter && { filter: JSON.stringify(filter) }),
        ...(sort && { sort }),
        ...(page && { page: String(page) }),
    });
    const { data } = await requestDirectus(`${endpoint}?${query}`, { next });

    const items: z.infer<Schema>[] = [];
    const errors: z.ZodError[] = [];
    (data as unknown[]).forEach((row) => {
        const result = schema.safeParse(row);
        if (result.success) {
            items.push(result.data);
        } else {
            errors.push(result.error);
        }
    });

    if (errors.length > 0) {
        const summary = `${errors.length} of ${data.length} rows from ${endpoint} are invalid. First: ${describeIssues(errors[0])}`;
        if (items.length === 0) {
            throw new DirectusError(summary);
        }
        console.error(summary);
    }
    return items;
};

export const fetchItems = <Schema extends z.ZodType>(
    collection: string,
    schema: Schema,
    options?: FetchOptions
): Promise<z.infer<Schema>[]> => fetchRows(`items/${collection}`, schema, options);
