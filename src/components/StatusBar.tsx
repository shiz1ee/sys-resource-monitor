import { theme } from "../theme"

export function StatusBar({ width }: { width: number }) {
    const compact = width < 75;
    return (
        <box
            width="100%"
            height={3}
            flexDirection="row"
            justifyContent="space-between"
            borderStyle="single"
            borderColor={theme.border}
            paddingLeft={1}
            paddingRight={1}   
            flexShrink={0} 
        >
            <text fg={theme.success} wrapMode="none">
                {compact ? "■ ONLINE" : "■ SYSTEM ONLINE"}
            </text>

            <text fg={theme.muted} wrapMode="none">
                {compact
                    ? "P:PROC G:GPU D:VIEW H:HELP ESC"
                    : "P: PROC | G: GPU | D: VIEW | H: HELP | ESC"}
            </text>

        </box>
    );
}