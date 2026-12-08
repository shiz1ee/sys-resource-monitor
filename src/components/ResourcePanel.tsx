import type { ReactNode } from "react";
import { theme } from "../theme";


type ResourcePanelProps = {
    title: string;
    color: string;
    children: ReactNode;
};

export function ResourcePanel({
    title,
    color,
    children,
}: ResourcePanelProps) {
    return (
        <box
            borderStyle="single"
            borderColor={theme.border}
            flexGrow={1}
            paddingLeft={1}
            paddingRight={1}
            flexDirection="column"  
            flexBasis={0}  
        >
            <text fg={color} flexShrink={0}>
                {title}
            </text>

            <box flexDirection="column" flexShrink={0}>
                {children}
            </box>
        </box>
    );
}