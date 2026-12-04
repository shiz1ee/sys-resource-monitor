import { useState, useEffect } from "react";

import {
    getSystemInfo,
    getCpuTimes,
    calculateCpuUsage,
    calculateMemoryUsage,
} from "../utils/system";

export function useTelementry() {
    const [system, setSystem] = useState(getSystemInfo);
    const [cpuUsage, setCpuUsage] = useState<number | null>(null);
    const [cpuHistory, setCpuHistory] = useState<number[]>([]);
    const [memoryHistory, setMemoryHistory] = useState<number[]>([]);

    useEffect(() => {
        let previousCpu = getCpuTimes();

        const interval = setInterval(() => {
            const currentCpu = getCpuTimes();

            const usage = calculateCpuUsage(
                previousCpu,
                currentCpu
            );

            setCpuUsage(usage);
            previousCpu = currentCpu;

            const currentSystem = getSystemInfo();
            setSystem(currentSystem);

            const { memoryUsage } =
                calculateMemoryUsage(currentSystem);
            
            setCpuHistory(prev => [...prev, usage].slice(-30));
            setMemoryHistory(prev => [...prev, memoryUsage].slice(-30));
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const { usedMemory, memoryUsage } =
        calculateMemoryUsage(system);
    
    return {
        system,
        cpuUsage,
        usedMemory,
        memoryUsage,
        cpuHistory,
        memoryHistory,
    };
}