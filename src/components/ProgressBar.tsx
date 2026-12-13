import { theme } from "../theme"

type ProgressBarProps = {
    value: number;
    segments?: number;
};

export function ProgressBar({
    value,
    segments = 24,
}: ProgressBarProps) {

    const count = Number.isFinite(segments)
        ? Math.max(1, Math.floor(segments))
        : 24;
    const safeValue = Number.isFinite(value)
        ? Math.max(0, Math.min(100, value))
        : 0;
    const filled = safeValue > 0
        ? Math.max(1, Math.round((safeValue / 100) * count))
        : 0;

    const color =
    safeValue >= 85
        ? theme.primary
        : safeValue >= 65
            ? theme.warning
            : theme.success;
    
    return (
        <text
            height={1}
            flexShrink={0}
            wrapMode="none"
        >
            <span fg={color}>
                {"█".repeat(filled)}
            </span>

            <span fg={theme.muted}>
                {"░".repeat(count - filled)}
            </span>
        </text>
    );
}