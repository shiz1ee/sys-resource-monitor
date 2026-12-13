import { theme } from "../theme"

export function StatusBar() {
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
                ■ SYSTEM ONLINE
            </text>

            <text fg={theme.muted} wrapMode="none">
                P: PROC | G: GPU | D: VIEW | ESC: EXIT
            </text>

        </box>
    );
}