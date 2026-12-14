import { useState, useEffect } from "react";
import { createCliRenderer, TextAttributes } from "@opentui/core";
import { createRoot, useKeyboard } from "@opentui/react";
import { ResourcePanel } from "./components/ResourcePanel";
import { theme } from "./theme";
import { formatBytes, formatSpeed } from "./utils/format";
import { ProgressBar } from "./components/ProgressBar";
import { Sparkline } from "./components/Sparkline";
import { useTelementry } from "./hooks/useTelemetry";
import { useStorage } from "./hooks/useStorage";
import { useWindowsTelemetry } from "./hooks/useWindowsTelemetry";
import { NetworkPanel } from "./components/NetworkPanel";
import {
  DashboardLayout,
  DashboardRow,
} from "./components/DashboardLayout";
import {
  useResponsiveLayout,
} from "./hooks/useResponsiveLayout"
import { GpuPanel } from "./components/GpuPanel";
import { ProcessPanel } from "./components/ProcessPanel";
import { SettingsPanel } from "./components/SettingsPanel";
import { refreshModes, nextRefreshMode, loadRefreshMode, saveRefreshMode } from "./settings";

function App({ onExit }: { onExit: () => void }) {
    const [details, setDetails] = useState(false);
    const [showGpu, setShowGpu] = useState(false);
    const [showProcesses, setShowProcesses] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [mode, setMode] = useState(loadRefreshMode)

    const config = refreshModes[mode];

    useEffect(() => {
        saveRefreshMode(mode);
    }, [mode]);

    const layout = useResponsiveLayout(details || showGpu || showProcesses || showSettings);

    useKeyboard((key) => {
    if (
        key.name === "escape" 
    ) {
        onExit();
    }
    if (key.name === "d") {
        setDetails(prev => !prev);
    }
    if (key.name === "g") {
        setShowGpu(prev => !prev);
        setShowProcesses(false);
        setShowSettings(false);
    }
    if (key.name === "p") {
        setShowProcesses(prev => !prev);
        setShowGpu(false);
        setShowSettings(false);
    }
    if (key.name === "h") {
        setShowSettings(prev => !prev);
        setShowGpu(false);
        setShowProcesses(false);
    }
    if (key.name === "r" && showSettings) {
        setMode(prev => nextRefreshMode(prev));
    }
    });

    const { system, cpuUsage, usedMemory, memoryUsage, cpuHistory, memoryHistory, } = useTelementry(config.cpuMs);
    const drives = useStorage();
    const { disk, network, gpu , processes} = useWindowsTelemetry(config.windowsMs);

    const diskActivity = disk
    ? Math.max(0, Math.min(100, 100 - disk.PercentIdleTime))
    : null;

    return (
    <DashboardLayout
        layout={layout}
        hostname={system.hostname}
        platform={system.platform}
    >
        

        {showSettings ? (
            <SettingsPanel  width={layout.contentWidth} mode={mode}/>
        ) : showProcesses ? (
            <ProcessPanel  width={layout.contentWidth} processes={processes} height={layout.contentHeight}/>
        ): showGpu ? (
            <GpuPanel 
                width={layout.contentWidth}
                gpu={gpu}
            />
        ) : (
            <>

        <DashboardRow layout={layout}>

            <ResourcePanel
                width={layout.panelWidth}
                title="01 // CPU"
                color={theme.primary}
            >
                <text attributes={TextAttributes.DIM} wrapMode={layout.fitGrid ? "none" : "word"} height={layout.fitGrid ? 1 : undefined} flexShrink={0}>
                    MODEL: {system.cpuModel}
                </text>

                <text attributes={TextAttributes.DIM}>
                    LOGICAL CORES: {system.cores}
                </text>

                <text attributes={TextAttributes.DIM}>
                    ARCHITECTURE: {system.architecture}
                </text>

                <text>
                    UTILIZATION: {cpuUsage === null
                        ? "--"
                        : cpuUsage.toFixed(1)}%
                </text>

                <ProgressBar
                    segments={layout.chartWidth}
                    value={cpuUsage ?? 0}
                />

                <box
                    flexDirection="column"
                    marginTop={layout.fitGrid ? 0 : 1}
                    flexShrink={0}
                >
                    <text attributes={TextAttributes.DIM}>
                        HISTORY // {Math.min(30, layout.chartWidth) * config.cpuMs / 1000}s MAX
                    </text>

                    <Sparkline
                        maxColumns={layout.chartWidth}
                        values={cpuHistory}
                    />
                </box>
            </ResourcePanel>

            <ResourcePanel
                width={layout.panelWidth}
                title="02 // MEMORY"
                color={theme.primary}
            >
                <text attributes={TextAttributes.DIM}>
                    TOTAL MEM: {formatBytes(system.totalmemory)}
                </text>

                <text attributes={TextAttributes.DIM}>
                    FREE MEM: {formatBytes(system.freememory)}
                </text>

                <text attributes={TextAttributes.DIM}>
                    USED MEM: {formatBytes(usedMemory)}
                </text>

                <text>
                    UTILIZATION: {memoryUsage.toFixed(1)}%
                </text>

                <ProgressBar
                    segments={layout.chartWidth}
                    value={memoryUsage}
                />

                <box
                    flexDirection="column"
                    marginTop={layout.fitGrid ? 0 : 1}
                    flexShrink={0}
                >
                    <text attributes={TextAttributes.DIM}>
                        HISTORY // {Math.min(30, layout.chartWidth) * config.cpuMs / 1000}s MAX
                    </text>

                    <Sparkline
                        maxColumns={layout.chartWidth}
                        values={memoryHistory}
                    />
                </box>
            </ResourcePanel>

        </DashboardRow>

        <DashboardRow layout={layout}>

            <ResourcePanel
                width={layout.panelWidth}
                title="03 // STORAGE"
                color={theme.secondary}
            >
                {drives.length === 0 && (
                    <text attributes={TextAttributes.DIM}>
                        NO DRIVE DATA YET
                    </text>
                )}

                {(layout.fitGrid ? drives.slice(0, 1) : drives).map(drive => (
                    <box
                        key={drive.mount}
                        flexDirection="column"
                        flexShrink={0}
                    >
                        {layout.fitGrid ? (
                            <>
                                <text
                                    fg={theme.secondary}
                                    wrapMode="none"
                                    height={1}
                                >
                                    {drive.mount} // {drive.use.toFixed(1)}%
                                    {drives.length > 1
                                        ? ` +${drives.length -1} more`
                                        : ""}
                                </text>

                                <text attributes={TextAttributes.DIM}>
                                    {formatBytes(drive.used)} / {formatBytes(drive.size)}
                                </text>
                            </>
                        ) : (
                            <>
                                <text fg={theme.secondary}>
                                    DRIVE {drive.mount} // {drive.type}
                                </text>

                                <text attributes={TextAttributes.DIM}>
                                    TOTAL: {formatBytes(drive.size)}
                                </text>

                                <text attributes={TextAttributes.DIM}>
                                    USED: {formatBytes(drive.used)}
                                </text>

                                <text attributes={TextAttributes.DIM}>
                                    FREE: {formatBytes(drive.available)}
                                </text>

                                <text>
                                    UTILIZATION: {drive.use.toFixed(1)}%
                                </text>
                            </>
                        )}

                        <ProgressBar
                            segments={layout.chartWidth}
                            value={drive.use}
                        />
                    </box>
                ))}

                <box
                    flexDirection="column"
                    marginTop={layout.fitGrid ? 0 : 1}
                    flexShrink={0}
                >
                    {!layout.fitGrid && (
                        <text fg={theme.secondary}>
                            I/O // ALL DRIVES
                        </text>
                    )}

                    <text>
                        READ: {formatSpeed(
                            disk?.DiskReadBytesPersec ?? null
                        )}
                    </text>

                    <text>
                        WRITE: {formatSpeed(
                            disk?.DiskWriteBytesPersec ?? null
                        )}
                    </text>

                    <text>
                        ACTIVITY: {diskActivity?.toFixed(1) ?? "--"}%
                    </text>

                    {!layout.fitGrid && diskActivity !== null && (
                        <ProgressBar
                            segments={layout.chartWidth}
                            value={diskActivity}
                        />
                    )}
                </box>
            </ResourcePanel>

            <NetworkPanel
                width={layout.panelWidth}
                network={network}
                compact={layout.fitGrid}
            />

        </DashboardRow>
        </>
        )}
    </DashboardLayout>
);
}

const renderer = await createCliRenderer({
    exitOnCtrlC: false,
});

const root = createRoot(renderer);

let closing = false;

function shutdown() {
    if (closing) return;

    closing = true;

    try {
        root.unmount();
    } finally {
        renderer.destroy();
    }
}

root.render(<App onExit={shutdown} />);