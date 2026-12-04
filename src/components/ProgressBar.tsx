import { theme } from "../theme"

type ProgressBarProps = {
    value: number;
    segments?: number;
};

export function ProgressBar({
    value,
    segments = 24,
}: ProgressBarProps) {
    const safeValue = Math.max(0, Math.min(100, value));
    const filled = Math.round((safeValue / 100) * segments);

    const color =
    value >= 85
        ? theme.primary
        : value >= 65
            ? theme.warning
            : theme.success
    
    return (
        <box flexDirection="row">
            <text fg={color}>
                {"█". repeat(filled)}
            </text>

            <text fg={theme.muted}>
                {"░". repeat(segments - filled)}
            </text>
        </box>
    );
}