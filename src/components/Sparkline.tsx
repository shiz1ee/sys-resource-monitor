import { theme } from "../theme";

type SparklineProps = {
    values: number[];
    color?: string;
};

const blocks = "▁▂▃▄▅▆▇█";

export function Sparkline({
    values,
    color = theme.success,
}: SparklineProps) {
    const graph = values.map(value => {
        const safeValue = Math.max(0, Math.min(100, value));

        const index = Math.round(
            (safeValue / 100) * (blocks.length - 1)
        );

        return blocks[index] ?? "__";
    }).join("");

    return <text fg={color}>{graph}</text>;
}