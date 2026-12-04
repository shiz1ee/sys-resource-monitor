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

export function getCpuTimes() {
    let idle = 0;
    let total = 0;

    for (const cpu of os.cpus()) {
        idle += cpu.times.idle;

        total += Object.values(cpu.times).reduce(
            (sum, time) => sum + time,
            0
        );
    }

    return { idle, total }
}

export function calculateCpuUsage(
    previous: ReturnType<typeof getCpuTimes>,
    current: ReturnType<typeof getCpuTimes>
): number {
    const idleDifference = current.idle - previous.idle;
    const totalDifference = current.total - previous.total;

    if (totalDifference <= 0) return 0;

    return (1 - idleDifference / totalDifference)* 100
}

export function calculateMemoryUsage(
    system: ReturnType<typeof getSystemInfo>
) {
    const usedMemory =
        system.totalmemory - system.freememory
    
    const memoryUsage =
        (usedMemory / system.totalmemory) * 100;
    
    return { usedMemory, memoryUsage };
        
        
}