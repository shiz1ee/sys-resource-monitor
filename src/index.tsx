import { createCliRenderer, TextAttributes } from "@opentui/core";
import { createRoot, useKeyboard, useRenderer } from "@opentui/react";
import { ResourcePanel } from "./components/ResourcePanel";
import { theme } from "./theme";
import { StatusBar } from "./components/StatusBar";
import { getSystemInfo } from "./utils/system";

function App() {
  const renderer = useRenderer();

  useKeyboard((key) => {
    if (key.name === "escape") {
      renderer.destroy();
    }
  });

  const system = getSystemInfo();
  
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
          <text>CPU Usage: --%</text>
        </ResourcePanel>
        <ResourcePanel title="02 // MEMORY" color={theme.primary}>
          <text attributes={TextAttributes.DIM}>
            TOTAL MEM: {system.totalmemory / 1024 / 1024 / 1024 }
          </text>
          <text attributes={TextAttributes.DIM}>
          FREE MEM: {system.freememory / 1024 / 1024 / 1024 }
        </text>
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
