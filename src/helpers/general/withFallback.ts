export const withFallback = <T>(request: Promise<T>, fallback: T, label: string): Promise<T> =>
    request.catch((error) => {
        console.error(`${label} unavailable:`, error);
        return fallback;
    });
