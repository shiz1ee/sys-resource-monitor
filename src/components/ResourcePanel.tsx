import type { ReactNode } from "react";
import { theme } from "../theme";


type ResourcePanelProps = {
    title: string;
    color: string;
    width: number;
    children: ReactNode;
};

export function ResourcePanel({
    title,
    color,
    width,
    children,
}: ResourcePanelProps) {
    return (
        <box
            width={width}
            flexShrink={0}
            borderStyle="single"
            borderColor={theme.border}
            paddingLeft={1}
            paddingRight={1}
            flexDirection="column"  
            overflow="hidden" 
        >
            <text fg={color} flexShrink={0}>
                {title}
            </text>

            <box flexDirection="column" flexShrink={0} width="100%">
                {children}
            </box>
        </box>
    );
}