import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

export const refreshModes = {
    live: {
        cpuMs: 1000,
        windowsMs: 2000,
    },
    balanced: {
        cpuMs: 2000,
        windowsMs: 4000,
    },
    eco: {
        cpuMs: 5000,
        windowsMs: 10000,
    },
} as const;

export type RefreshMode = keyof typeof refreshModes;

const modes: RefreshMode[] = ["live", "balanced", "eco"];

const configDir = join(
    process.env.LOCALAPPDATA ?? homedir(),
    "Elysium"
);

const configFile = join(configDir, "settings.json");

export function nextRefreshMode(mode: RefreshMode): RefreshMode {
    return modes[(modes.indexOf(mode) + 1) % modes.length]!;
}

export function loadRefreshMode(): RefreshMode {
    try {
        const data = JSON.parse(readFileSync(configFile, "utf8"));

        if (modes.includes(data.refreshMode))
            return data.refreshMode;
    } catch {}

    return "live";
}

export function saveRefreshMode(mode: RefreshMode) {
    try {
        mkdirSync(configDir, { recursive: true });

        writeFileSync(
            configFile,
            JSON.stringify({ refreshMode: mode }, null, 2)
        );
    } catch {}
}