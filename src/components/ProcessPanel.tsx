import { useState } from "react";
import { useKeyboard } from "@opentui/react";
import { TextareaRenderable, TextAttributes } from "@opentui/core";
import { ResourcePanel } from "./ResourcePanel";
import { theme } from "../theme";
import type { ProcessTelemetry } from "../providers/windows";

type ProcessPanelProps = {
    width: number;
    processes: ProcessTelemetry[] | null;
    height: number;
};

type SortMode = "cpu" | "memory";

function formatMemory(bytes: number) {
    if (bytes >= 1024 ** 3)
        return (bytes / 1024 ** 3).toFixed(1) + " GB";
    return (bytes / 1024 ** 2).toFixed(1) + " MB";
}

export function ProcessPanel({
    width,
    processes,
    height,
}: ProcessPanelProps) {
    const [sort, setSort] = useState<SortMode>("memory");
    const [page, setPage] = useState(0);
    const [grouped, setGrouped] = useState(true);

    const pageSize = Math.max(
        1,
        Math.min(20, height -11)
    );

    const groups = new Map<
        string, ProcessTelemetry & { count: number }
    >();

    for (const proc of processes ?? []) {
        const name = proc.name.trim().replace(/#[0-9]+$/, "");
        const key = grouped ? name.toLowerCase() : String(proc.pid);

        const existing = groups.get(key);

        if (existing) {
            existing.cpu += proc.cpu;
            existing.memory += proc.memory;
            existing.count++;
        } else {
            groups.set(key, {
                ...proc,
                name: grouped ? name : proc.name,
                count: 1,
            });
        }
    }

    const sorted = [...groups.values()].sort(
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

        if (key.name === "a") {
            setGrouped(prev => !prev);
            setPage(0);
        }
    });
    const nameWidth = Math.max(8, width - 33);

    return (
    <ResourcePanel
        width={width}
        title="06 // PROCESS MONITOR"
        color={theme.primary}
    >
        <text attributes={TextAttributes.DIM}>
            PROCESSES: {processes?.length ?? 0} | {grouped ? "GROUPED" : "INDIVIDUAL"}: {sorted.length} | SORT: {sort.toUpperCase()}
        </text>

        <text fg={theme.muted}>
            S: SORT | A: GROUP | LEFT/RIGHT: PAGE
        </text>

        <box
        marginTop={1} flexDirection="column"
        >
            <text fg={theme.secondary} wrapMode="none">
                {(grouped ? "COUNT" : "PID").padEnd(8)}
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
                    {String(grouped ? proc.count : proc.pid).padEnd(8)}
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

