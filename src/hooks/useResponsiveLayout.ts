import { useTerminalDimensions } from "@opentui/react"

export function useResponsiveLayout(details = false) {
    const { width, height } = useTerminalDimensions();

    const tooSmall = width < 50 || height < 14;
    const wide = width >= 90;

    const fitGrid = wide && height >= 31 && !details;

    const compactHeader =
        fitGrid || height < 30 || width < 65;
    
    const contentWidth = Math.max(
        1,
        width - (fitGrid ? 2 : 4)
    );

    const panelWidth = wide 
        ? Math.floor((contentWidth -1) / 2)
        : contentWidth;
    
    const chartWidth = Math.max(
        1,
        panelWidth - 4
    );

    const rowHeight = Math.max(
        1,
        Math.floor((height - 11) / 2)
    );

    const contentHeight = Math.max(
        1,
        height - (compactHeader ? 10 : 14)
    );

    return {
        width,
        height,
        tooSmall,
        wide,
        fitGrid,
        compactHeader,
        contentWidth,
        panelWidth,
        chartWidth,
        rowHeight,
        contentHeight,
    };
}

export type ResponsiveLayout =
    ReturnType<typeof useResponsiveLayout>;
