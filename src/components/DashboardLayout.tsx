import type { ReactNode } from "react";
import { TextAttributes } from "@opentui/core";
import type { ResponsiveLayout } from "../hooks/useResponsiveLayout";
import { theme } from "../theme";
import { StatusBar } from "./StatusBar";

type LayoutProps = {
    layout: ResponsiveLayout;
    hostname: string;
    platform: string;
    children: ReactNode;
};

export function DashboardLayout({
    layout,
    hostname,
    platform,
    children,
}: LayoutProps) {
    if (layout.tooSmall) {
        return (
            <box
                width={layout.contentWidth}
                height={layout.height}
                flexDirection="column"
                justifyContent="center"
                alignItems="center"
            >
                <text fg={theme.warning}> 
                    TERMINAL TOO SMALL
                </text>

                <text attributes={TextAttributes.DIM}>
                    Minimum: 50 x 14
                </text>

                <text>Resize to continue</text>
                <text>ESC: EXIT</text>
            </box>
        );
    }

    return (
        <box
            width={layout.width}
            height={layout.height}
            flexDirection="column"
            borderStyle="single"
            borderColor="#00c133"
            gap={1}
            overflow="hidden"
        >
            <box
                width="100%"
                flexDirection="column"
                borderStyle="double"
                borderColor="#00c133"
                paddingLeft={1}
                paddingRight={1}
                flexShrink={0}
            >
                <text
                    fg={theme.primary}
                    attributes={TextAttributes.BOLD}
                    flexShrink={0}
                >
                    SYS-Makers-Elysium
                </text>

                {!layout.compactHeader && (
                    <>
                        <text fg={theme.primary} flexShrink={0}>
                            SYSTEM DIAGNOSTICS INTERFACE
                        </text>

                        <text attributes={TextAttributes.DIM} flexShrink={0}>
                            VERSION 0.1.0
                        </text>

                        <text attributes={TextAttributes.DIM} flexShrink={0}>
                            HOST: {hostname}
                        </text>

                        <text attributes={TextAttributes.DIM} flexShrink={0}>
                            PLATFORM: {platform}
                        </text>
                    </>
                )}
            </box>

            {layout.fitGrid ? (
                <box
                    width="100%"
                    flexDirection="column"
                    flexGrow={1}
                    flexBasis={0}
                    minHeight={0}
                    gap={1}
                    overflow="hidden"
                >
                    {children}
                </box>
            ): (
                <scrollbox
                    width="100%"
                    flexGrow={1}
                    flexBasis={0}
                    minHeight={0}
                    scrollY
                    scrollX={false}
                    focused
                    contentOptions={{
                        flexDirection: "column",
                        alignItems: "flex-start",
                        gap: 1,
                    }}
                >
                    {children}
                </scrollbox>
            )}

            <StatusBar width={layout.width}/>
        </box>
    )
}

export function DashboardRow({
    layout,
    children,
}: {
    layout: ResponsiveLayout;
    children: ReactNode;
}) {
    return (
        <box
            width={layout.contentWidth}
            height={layout.fitGrid ? layout.rowHeight : undefined}
            flexDirection={layout.wide ? "row" : "column"}
            alignItems ="stretch"
            flexShrink={0}
            gap={1}
        >
            {children}
        </box>
    );
}