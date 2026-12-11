import { TextAttributes } from "@opentui/core";
import { ResourcePanel } from "./ResourcePanel";
import { formatSpeed } from "../utils/format";
import { theme } from "../theme";

import type {
    NetworkTelemetry,
} from "../providers/windows";

type NetworkPanelProps = {
    width: number;
    network: NetworkTelemetry[] | null;
};

export function NetworkPanel({
    width,
    network,
}: NetworkPanelProps) {
    const interfaces = [...(network ?? [])].sort(
        (a, b) => 
        (b.BytesReceivedPersec + b.BytesSentPersec) -
        (a.BytesReceivedPersec + a.BytesSentPersec)
    );

    return (
        <ResourcePanel
            width={width}
            title="04 // NETWORK"
            color={theme.secondary}
        >
            {network === null && (
                <text attributes={TextAttributes.DIM}>
                    TELEMETRY UNAVAILABLE
                </text>
            )}

            {network !== null && interfaces.length === 0 && (
                <text attributes={TextAttributes.DIM}>
                    NO INTERFACES DETECTED
                </text>
            )}

            {interfaces.map(adapter => (
                <box
                    key={adapter.Name}
                    flexDirection="column"
                    flexShrink={0}
                    marginTop={1}
                >
                    <text fg={theme.success}>
                        RX: {formatSpeed(adapter.BytesReceivedPersec)}
                    </text>

                    <text fg={theme.warning}>
                        TX: {formatSpeed(adapter.BytesSentPersec)}
                    </text>

                    <text attributes={TextAttributes.DIM}>
                        {adapter.BytesReceivedPersec > 0 ||
                         adapter.BytesSentPersec > 0
                            ? "TRAFFIC DETECTED"
                            : "NO TRAFFIC"}
                    </text>
                </box>
            ))}
        </ResourcePanel>
    );
}