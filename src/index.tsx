import { createCliRenderer, TextAttributes } from "@opentui/core";
import { createRoot, useKeyboard, useRenderer } from "@opentui/react";
import { ResourcePanel } from "./components/ResourcePanel";
import { theme } from "./theme";
import { StatusBar } from "./components/StatusBar";
import { formatBytes, formatSpeed } from "./utils/format";
import { ProgressBar } from "./components/ProgressBar";
import { Sparkline } from "./components/Sparkline";
import { useTelementry } from "./hooks/useTelemetry";
import { useStorage } from "./hooks/useStorage";
import { useDiskTelementry } from "./hooks/useDiskTelemetry";


function App() {
  const renderer = useRenderer();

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
    <box
      flexGrow={1}
      flexDirection="column"
      borderStyle="single"
      borderColor="#00c133"
      padding={1}  
    >
      <box 
        flexDirection="column"
        borderStyle="double"
        borderColor="#00c133"
        paddingLeft={1}
        paddingRight={1}
        flexShrink={0}
      >
        <text fg="#ff0000" attributes={TextAttributes.BOLD}>
          SYS-Makers-Elysium
        </text>

        <text fg="#ff0000">
          SYSTEM DIAGNOSTICS INTERFACE
        </text>

        <text attributes={TextAttributes.DIM}>
          VERSION 0.1.0
        </text>
        <text attributes={TextAttributes.DIM}>
          HOST: {system.hostname}
        </text>
        <text attributes={TextAttributes.DIM}>
          PLATFORM: {system.platform}
        </text>

      </box>
      <box flexDirection="row" gap={1} flexGrow={1}>
        <ResourcePanel title="01 // CPU" color={theme.primary}>
          <text attributes={TextAttributes.DIM}>
            MODEL: {system.cpuModel}
          </text>
          <text attributes={TextAttributes.DIM}>
            LOGICAL CORES: {system.cores}
          </text>
          <text attributes={TextAttributes.DIM}>
            ARCHITECHTURE: {system.architecture}
          </text>
          <text>
            UTILIZATION: {cpuUsage === null
              ? "--"
              : cpuUsage.toFixed(1)}%
          </text>
          <ProgressBar value={cpuUsage ?? 0 } />
          <box flexDirection="column" marginTop={1}>
            <text attributes={TextAttributes.DIM}>
              HISTORY // 30s
            </text>

            <Sparkline values={cpuHistory} />
          </box>
        </ResourcePanel>
        <ResourcePanel title="02 // MEMORY" color={theme.primary}>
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
          UTILIZATION: {(memoryUsage).toFixed(1)}%
        </text>
        <ProgressBar value={memoryUsage} />
        <box flexDirection="column" marginTop={1}>
            <text attributes={TextAttributes.DIM}>
              HISTORY // 30s
            </text>

            <Sparkline values={memoryHistory} />
          </box>
        </ResourcePanel>
    </box>
    <box flexDirection="row" gap={1} flexGrow={2}>
        <ResourcePanel title="03 // STORAGE" color={theme.secondary}>
          {drives.map(drive => (
            <box
              key={drive.mount}
              flexDirection="column"
              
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

              <ProgressBar value={drive.use} />
            </box>
          ))}
          <box flexDirection="column" marginTop={1}>
            <text fg={theme.secondary}>
              I/O // ALL DRIVES
            </text>

            <text>
              READ: {formatSpeed(disk?.DiskReadBytesPersec ?? null)}
            </text>

            <text>
              WRITE: {formatSpeed(disk?.DiskWriteBytesPersec ?? null)}
            </text>

            <text>
              ACTIVITY: {diskActivity?.toFixed(1) ?? "--"}%
            </text>

            {diskActivity !== null && (
              <ProgressBar value={diskActivity} />
            )}
          </box>
        </ResourcePanel>
        <ResourcePanel title="04 // NETWORK" color={theme.secondary}>
          <text attributes={TextAttributes.DIM}>
            NETWORK Usage: --%
          </text>
        </ResourcePanel>
    </box>
    <StatusBar />
    </box>
  );
}

const renderer = await createCliRenderer();
createRoot(renderer).render(<App />);
