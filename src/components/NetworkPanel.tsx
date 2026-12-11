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
    compact: boolean;
};

export function NetworkPanel({
    width,
    network,
    compact,
}: NetworkPanelProps) {
    const interfaces = [...(network ?? [])].sort(
        (a, b) => 
        (b.BytesReceivedPersec + b.BytesSentPersec) -
        (a.BytesReceivedPersec + a.BytesSentPersec)
    );

    const visibleInterfaces = compact
        ? interfaces.slice(0, 2)
        : interfaces;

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

            {visibleInterfaces.map((adapter, index) => (
                <box
                    key={adapter.Name}
                    flexDirection="column"
                    flexShrink={0}
                    marginTop={compact ? 0 : 1}
                >
                    <text
                        fg={theme.secondary}
                        wrapMode="none"
                        height={1}
                        flexShrink={0}
                    >
                        {adapter.Name?.trim() ||
                            `ADAPTER ${index + 1}`}
                    </text>

                    <text fg={theme.success}>
                        DOWNLOAD / RX: {formatSpeed(adapter.BytesReceivedPersec)}
                    </text>

                    <text fg={theme.warning}>
                        UPLOAD / TX: {formatSpeed(adapter.BytesSentPersec)}
                    </text>

                    {!compact && (
                        <text attributes={TextAttributes.DIM}>
                        {adapter.BytesReceivedPersec > 0 ||
                         adapter.BytesSentPersec > 0
                            ? "TRAFFIC DETECTED"
                            : "NO TRAFFIC"}
                    </text>
                    )}
                </box>
            ))}

            {compact && interfaces.length > 2 && (
                <text
                    attributes={TextAttributes.DIM}
                >
                    +{interfaces.length - 2} MORE // PRESS D
                </text>
            )}
        </ResourcePanel>
    );
}