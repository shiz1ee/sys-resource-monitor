import { createCliRenderer, TextAttributes } from "@opentui/core";
import { createRoot, useKeyboard, useRenderer } from "@opentui/react";
import { ResourcePanel } from "./components/ResourcePanel";
import { theme } from "./theme";
import { formatBytes, formatSpeed } from "./utils/format";
import { ProgressBar } from "./components/ProgressBar";
import { Sparkline } from "./components/Sparkline";
import { useTelementry } from "./hooks/useTelemetry";
import { useStorage } from "./hooks/useStorage";
import { useDiskTelementry } from "./hooks/useDiskTelemetry";
import {
  DashboardLayout,
  DashboardRow,
} from "./components/DashboardLayout";
import {
  useResponsiveLayout,
} from "./hooks/useResponsiveLayout"

function App() {
  const renderer = useRenderer();
  const layout = useResponsiveLayout();

  useKeyboard((key) => {
    if (key.name === "escape") {
      renderer.destroy();
    }
  });

  const { system, cpuUsage, usedMemory, memoryUsage, cpuHistory, memoryHistory, } = useTelementry();
  const drives = useStorage();
  const disk = useDiskTelementry();

  const diskActivity = disk
    ? Math.max(0, Math.min(100, 100 - disk.PercentIdleTime))
    : null;
  
  return (
    <DashboardLayout
        layout={layout}
        hostname={system.hostname}
        platform={system.platform}
    >
        <DashboardRow layout={layout}>

            <ResourcePanel
                width={layout.panelWidth}
                title="01 // CPU"
                color={theme.primary}
            >
                <text attributes={TextAttributes.DIM}>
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
                    marginTop={1}
                    flexShrink={0}
                >
                    <text attributes={TextAttributes.DIM}>
                        HISTORY // {Math.min(30, layout.chartWidth)}s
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
                    marginTop={1}
                    flexShrink={0}
                >
                    <text attributes={TextAttributes.DIM}>
                        HISTORY // {Math.min(30, layout.chartWidth)}s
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

                {drives.map(drive => (
                    <box
                        key={drive.mount}
                        flexDirection="column"
                        flexShrink={0}
                    >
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

                        <ProgressBar
                            segments={layout.chartWidth}
                            value={drive.use}
                        />
                    </box>
                ))}

                <box
                    flexDirection="column"
                    marginTop={1}
                    flexShrink={0}
                >
                    <text fg={theme.secondary}>
                        I/O // ALL DRIVES
                    </text>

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

                    {diskActivity !== null && (
                        <ProgressBar
                            segments={layout.chartWidth}
                            value={diskActivity}
                        />
                    )}
                </box>
            </ResourcePanel>

            <ResourcePanel
                width={layout.panelWidth}
                title="04 // NETWORK"
                color={theme.secondary}
            >
                <text attributes={TextAttributes.DIM}>
                    NETWORK Usage: --%
                </text>
            </ResourcePanel>

        </DashboardRow>
    </DashboardLayout>
);
}

const renderer = await createCliRenderer();
createRoot(renderer).render(<App />);
