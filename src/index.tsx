import { createCliRenderer, TextAttributes } from "@opentui/core";
import { createRoot, useKeyboard, useRenderer } from "@opentui/react";
import { ResourcePanel } from "./components/ResourcePanel";
import { theme } from "./theme";
import { StatusBar } from "./components/StatusBar";
import { getSystemInfo, getCpuTimes, calculateCpuUsage } from "./utils/system";
import { formatBytes } from "./utils/format";
import { useState, useEffect } from "react";
import { ProgressBar } from "./components/ProgressBar";
import { Sparkline } from "./components/Sparkline";

function App() {
  const renderer = useRenderer();

  useKeyboard((key) => {
    if (key.name === "escape") {
      renderer.destroy();
    }
  });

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

      const ramUsage =
        ((currentSystem.totalmemory = currentSystem.freememory) /
          currentSystem.totalmemory) * 100
      
      setCpuHistory(prev => [...prev, usage].slice(-30));

      setMemoryHistory(prev => [...prev, ramUsage].slice(-30));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const usedMemory = system.totalmemory - system.freememory;
  const memoryUsage = (usedMemory / system.totalmemory) * 100;
  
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
        padding={1}  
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
    <box flexDirection="row" gap={1} flexGrow={1}>
        <ResourcePanel title="03 // STORAGE" color={theme.secondary}>
          <text attributes={TextAttributes.DIM}>
            STORAGE Usage: --%
          </text>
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
