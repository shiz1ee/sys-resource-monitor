import { useState, useEffect } from "react";

import {
    startWindowsMonitor,
    type WindowsTelemetry,
} from "../providers/windows";

export function useWindowsTelemetry(refreshMs = 2000) {
    const [telemetry, setTelemetry] =
        useState<WindowsTelemetry | null>(null);
    
    useEffect(() => {
        if (process.platform !== "win32") return;
        setTelemetry(null);

        let proc: ReturnType<typeof startWindowsMonitor>;

        try {
            proc = startWindowsMonitor(refreshMs);
        } catch {
            setTelemetry(null);
            return;
        }

        let active = true;
        let stopped = false;

        function stop() {
            if (stopped) return;

            stopped = true;

            if (proc.exitCode === null) {
                proc.kill();
            }
        }

        process.once("exit", stop);

        async function readStream() {
            const decoder = new TextDecoder();
            let buffer = "";

            try {
                for await (const chunk of proc.stdout) {
                    if (!active) break;

                    buffer += decoder.decode(chunk, {
                        stream: true,
                    });

                    const lines = buffer.split("\n");

                    buffer = lines.pop() ?? "";

                    for (const line of lines) {
                        if (!line.trim()) continue;

                        try {
                            const data = 
                                JSON.parse(line) as WindowsTelemetry;
                            
                            if (active) {
                                setTelemetry(data);
                            }
                        } catch {
                            if (active) {
                                setTelemetry(null);
                            }
                        }
                    }
                }
            } catch {
                if (active) setTelemetry(null);
            } finally {
                if (active) setTelemetry(null);

                stop();
            }
        }

        void readStream();

        return () => {
            active = false;

            process.off("exit", stop);

            stop();
        };
    }, [refreshMs]);

    return {
        disk: telemetry?.disk ?? null,
        network: telemetry?.network ?? null,
        gpu: telemetry?.gpu ?? null,
        processes: telemetry?.processes ?? null,
    };
}