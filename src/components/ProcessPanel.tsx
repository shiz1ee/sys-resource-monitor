import { useState } from "react";
import { useKeyboard } from "@opentui/react";
import { TextareaRenderable, TextAttributes } from "@opentui/core";
import { ResourcePanel } from "./ResourcePanel";
import { theme } from "../theme";
import type { ProcessTelemetry } from "../providers/windows";

type ProcessPanelProps = {
    width: number;
    processes: ProcessTelemetry[] | null;
};

type SortMode = "cpu" | "memory";

function formatMemory(bytes: number) {
    if (bytes >= 1024 ** 3)
        return (bytes / 1024 ** 3).toFixed(1) + " GiB";
    return (bytes / 1024 ** 2).toFixed(1) + " MiB";
}

export function ProcessPanel({
    width,
    processes,
}: ProcessPanelProps) {
    const [sort, setSort] = useState<SortMode>("cpu");
    const [page, setPage] = useState(0);

    const pageSize = 20;

    const sorted = [...(processes ?? [])].sort(
        (a, b) => b[sort] - a[sort]
    );

    const totalPages = Math.max(
        1, Math.ceil(sorted.length / pageSize)
    );

    const currentPage = Math.min(page, totalPages - 1);

    const visible = sorted.slice(
        currentPage * pageSize,
        (currentPage + 1) * pageSize
    );

    useKeyboard((key) => {
        if (key.name === "s") {
            setSort(prev => prev === "cpu" ? "memory" : "cpu");
            setPage(0);
        }

        if (key.name === "right") {
            setPage(Math.min(totalPages - 1, currentPage + 1));
        }

        if (key.name === "left") {
            setPage(Math.max(0, currentPage - 1));
        }
    });
    const nameWidth = Math.max(8, width - 33);

    return (
    <ResourcePanel
        width={width}
        title="06 // PROCESS MONITOR"
        color="primary"
    >
        <text attributes={TextAttributes.DIM}>
            PROCESSES: {sorted.length} | SORT: {sort.toUpperCase()}
        </text>

        <text fg={theme.muted}>
            S: SORT | LEFT/RIGHT: PAGE
        </text>

        <box
        marginTop={1} flexDirection="column"
        >
            <text fg={theme.secondary} wrapMode="none">
                {"PID".padEnd(8)}
                {"PROCESS".padEnd(nameWidth)}
                {"CPU %".padStart(8)}
                {"RAM".padStart(12)}
            </text>

            {processes === null && (
                <text>PROCESS TELEMETRY UNAVAILABLE</text>
            )}

            {visible.map(proc => (
                <text
                    key={proc.pid}
                    wrapMode="none"
                    flexShrink={0}
                >
                    {String(proc.pid).padEnd(8)}
                    {proc.name.slice(0, nameWidth).padEnd(nameWidth)}
                    {proc.cpu.toFixed(1).padStart(8)}
                    {formatMemory(proc.memory).padStart(12)}
                </text>
            ))}
        </box>

        <box marginTop={1}>
            <text fg={theme.muted}>
                PAGE {currentPage + 1} / {totalPages}
            </text>
        </box>
    </ResourcePanel>
    );
}

