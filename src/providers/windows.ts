export type DiskTelementry = {
    Name: string;
    DiskReadBytesPersec: number;
    DiskWriteBytesPersec: number;
    PercentIdleTime: number;
};

const diskScript = `
$ErrorActionPreference = 'stop'

while ($true) {
    Get-CimInstance Win32_PerfFormattedData_PerfDisk_PhysicalDisk |
    Where-Object { $_.Name -eq '_Total' } |
    Select-Object Name, DiskReadBytesPersec, DiskWriteBytesPersec, PercentIdleTime |
    ConvertTo-Json -Compress
    
    Start-Sleep -Seconds 2
}
`;

export function startDiskMonitor() {
    return Bun.spawn(
        [
            "powershell.exe",
            "-NoProfile",
            "-NonInteractive",
            "-Command",
            diskScript,
        ],
        {
            stdout: "pipe",
            stderr: "inherit",
        }
    );
}