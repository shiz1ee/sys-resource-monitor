export function formatBytes(bytes: number): string {
    return (bytes / 1024 **3).toFixed(1) + " GiB";
}