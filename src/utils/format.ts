export function formatBytes(bytes: number): string {
    return (bytes / 1024 **3).toFixed(1) + " GiB";
}

export function formatSpeed(bytes: number | null): string {
    if (bytes === null || !Number.isFinite(bytes) || bytes < 0)
        return "--";
    if (bytes >= 1024 ** 3)
        return (bytes / 1024 ** 3).toFixed(1) + " GiB/s";
    if (bytes >= 1024 ** 2)
        return (bytes / 1024 ** 2).toFixed(1) + " MiB/s";
    if (bytes >= 1024)
        return (bytes / 1024).toFixed(1) + " KiB/s";

    return bytes.toFixed(0) + " B/s";
}