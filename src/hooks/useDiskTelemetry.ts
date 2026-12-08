import { useState, useEffect } from "react";

import {
    startDiskMonitor,
    type DiskTelementry,
} from "../providers/windows";

export function useDiskTelementry() {
    const [disk, setDisk] = useState<DiskTelementry | null>(null);

    useEffect(() => {
        if (process.platform !== "win32") return;

        const proc = startDiskMonitor();
        let active = true;

        async function readStream() {
            const decoder = new TextDecoder();
            let buffer = "";

            try {
                for await (const chunk of proc.stdout) {
                    if (!active) break;

                    buffer += decoder.decode(chunk, { stream: true });

                    const lines = buffer.split("\n");
                    buffer = lines.pop() ?? "";

                    for (const line of lines) {
                        if (!line.trim()) continue;

                        const data = JSON.parse(line) as DiskTelementry;

                        if (active) setDisk(data);
                    }
                }
            } catch {
                if (active) setDisk(null);
            } finally {
                if (active) setDisk(null);
                proc.kill();
            }
        }

        void readStream();

        return () => {
            active = false;
            proc.kill();
        };
    }, []);

    return disk;
}