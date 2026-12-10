import { theme } from "../theme";

type SparklineProps = {
    values: number[];
    color?: string;
    maxColumns?: number;
};

const blocks = "▁▂▃▄▅▆▇█";

export function Sparkline({
    values,
    color = theme.success,
    maxColumns = 30,
}: SparklineProps) {
    const count = Number.isFinite(maxColumns)
        ? Math.max(1, Math.floor(maxColumns))
        : 30;
    
    const graph = values.slice(-count).map(value => {
        const safeValue = Number.isFinite(value)
            ? Math.max(0, Math.min(100, value))
            : 0;

        const index = Math.round(
            (safeValue / 100) * (blocks.length - 1)
        );

        return blocks[index] ?? "__";
    }).join("");

    return (
        <text
            fg={color}
            height={1}
            flexShrink={0}
            wrapMode="none"
        >
            {graph || "--"}
        </text>
    );
}