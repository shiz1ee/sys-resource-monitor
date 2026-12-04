import * as os from "node:os";

export function getSystemInfo() {
    return {
        hostname: os.hostname(),
        platform: os.platform(),
        architecture: os.arch(),
        cpuModel: os.cpus()[0]?.model ?? "Unknown",
        cores: os.cpus().length,
        uptime: os.uptime(),
        totalmemory: os.totalmem(),
        freememory: os.freemem(),

    };
}