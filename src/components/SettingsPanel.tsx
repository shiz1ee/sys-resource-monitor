import { TextAttributes } from "@opentui/core";
import { ResourcePanel } from "./ResourcePanel";
import { theme } from "../theme";
import { refreshModes, type RefreshMode } from "../settings";

type SettingsPanelProps = {
    width: number;
    mode: RefreshMode;
};

export function SettingsPanel({
    width,
    mode,
}: SettingsPanelProps) {
    const config = refreshModes[mode];

    return (
        <ResourcePanel
            width={width}
            title="07 // SYSTEM CONFIGURATION"
            color={theme.primary}
        >
            <text fg={theme.secondary}>
                TELEMETRY SETTINGS
            </text>
            <text>
                PERFORMANCE MODE: {mode.toUpperCase()}
            </text>

            <text attributes={TextAttributes.DIM}>
                CPU / RAM: {config.cpuMs / 1000}s
            </text>

            <text attributes={TextAttributes.DIM}>
                WINDOWS TELEMETRY: {config.windowsMs / 1000}s
            </text>
            
            <text fg={theme.success}>
                R: CHANGE PERFORMANCE MODE
            </text>

            <box marginTop={1} flexDirection="column">
                <text fg={theme.secondary}>
                    KEYBOARD SHORTCUTS
                </text>
                <text>P       Process monitor</text>
                <text>G       GPU monitor</text>
                <text>D       Dashboard detail view</text>
                <text>H       Settings / Help</text>
                <text>R       Change refresh mode</text>
                <text>S       Process sorting</text>
                <text>A       Group processes</text>
                <text>LEFT/RIGHT    CHange process page</text>
                <text>ESC     Exit Elysium</text>
            </box>

            <box marginTop={1}>
                <text fg={theme.muted}>
                    PREFERENCES ARE SAVED AUTOMATICALLY
                </text>
            </box>
        </ResourcePanel>
    );
}