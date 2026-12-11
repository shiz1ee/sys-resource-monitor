export type DiskTelemetry = {
    Name: string;
    DiskReadBytesPersec: number;
    DiskWriteBytesPersec: number;
    PercentIdleTime: number;
};

export type NetworkTelemetry = {
    Name: string;
    BytesReceivedPersec: number;
    BytesSentPersec: number;
}

export type WindowsTelemetry = {
    disk: DiskTelemetry | null;
    network: NetworkTelemetry[] | null;
};

const telemetryScript = `
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)

while ($true) {
    $disk = $null
    $network = $null
    
    try {
        $disk = Get-CimInstance Win32_perfFormattedData_PerfDisk_PhysicalDisk |
            Where-Object { $_.Name -eq '_Total' } |
            Select-Object Name, DiskReadBytesPersec, DiskWriteBytesPersec, PercentIdleTime
    } catch {}
            
    try {
        $network = @(Get-CimInstance Win32_PerfFormattedData_Tcpip_NetworkInterface |
            Select-Object Name, BytesReceivedPersec, BytesSentPersec)
    } catch {}
    
    [PSCustomObject]@{
        disk = $disk
        network = $network
    } | ConvertTo-Json -Depth 4 -Compress
    
    Start-Sleep -Seconds 2
}`

export function startWindowsMonitor() {
    return Bun.spawn(
        [
            "powershell.exe",
            "-NoProfile",
            "-NonInteractive",
            "-Command",
            telemetryScript,
        ],
        {
            stdout: "pipe",
            stderr: "inherit",
        }
    );
}