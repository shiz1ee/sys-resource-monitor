import { TextAttributes } from "@opentui/core";
import { ResourcePanel } from "./ResourcePanel";
import { ProgressBar } from "./ProgressBar";
import { theme } from "../theme";
import type { GpuTelemetry } from "../providers/windows";

type GpuPanelProps = {
    width: number;
    gpu: GpuTelemetry[] | null;
};

function formatMemory(bytes: number) {
    if (bytes >= 1024 ** 3)
        return (bytes / 1024 ** 3).toFixed(1) + " Gb";
    return (bytes / 1024 ** 2).toFixed(1) + " Mb";
}

export function GpuPanel({
    width,
    gpu,
}: GpuPanelProps) {
    return (
        <ResourcePanel
            width={width}
            title = "05 // GRAPHICS PROCESSING"
            color={theme.secondary}
        >
            {gpu === null && (
                <text
                    attributes={TextAttributes.DIM}
                >
                    GPU TELEMETRY UNAVAILABLE
                </text>
            )}

            {gpu?.length === 0 && (
                <text>NO GPU COUNTERS DETECTED</text>
            )}

            {gpu?.map((adapter) => (
                <box
                    key={adapter.id}
                    flexDirection="column"
                    marginTop={1}
                    flexShrink={0}
                >
                    <text
                        fg={theme.secondary}
                        attributes={TextAttributes.BOLD}
                    >
                        {adapter.name.toUpperCase()}
                    </text>

                    {adapter.name === "Unknown adapter" && (
                        <text attributes={TextAttributes.DIM}>
                            {adapter.id}
                        </text>
                    )}

                    <text>
                        UTILIZATION: {
                            adapter.utilization === null
                                ? "--"
                                : `${adapter.utilization.toFixed(1)}%`
                        }
                    </text>

                        <ProgressBar 
                            segments={Math.max(1, width - 4)}
                            value={adapter.utilization ?? 0}
                        />

                        <text>
                            DEDICATED MEMORY: {
                                formatMemory(adapter.dedicatedUsage) + " / " +
                                    (adapter.dedicatedTotal
                                        ? formatMemory(adapter.dedicatedTotal)
                                        : "--"
                                    )
                            }
                        </text>

                        <text>
                            SHARED MEMORY: {
                                formatMemory(adapter.sharedUsage)
                            }
                        </text>
                </box>
            ))}
        </ResourcePanel>
    );
}
