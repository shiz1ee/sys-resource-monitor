import { useTerminalDimensions } from "@opentui/react"

export function useResponsiveLayout() {
    const { width, height } = useTerminalDimensions();

    const toosmall = width < 50 || height < 14;
    const wide = width >= 90;
    const compactHeader = height < 30 || width < 65;

    const contentWidth = Math.max(1, width - 4);

    const panelWidth = wide
        ? Math.floor((contentWidth -1) / 2)
        : contentWidth;
    
    const chartWidth = Math.max(1, panelWidth - 4);

    return {
        width,
        height,
        toosmall,
        wide,
        compactHeader,
        contentWidth,
        panelWidth,
        chartWidth,
    };
}

export type ResponsiveLayout =
    ReturnType<typeof useResponsiveLayout>;
