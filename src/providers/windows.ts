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

export type GpuTelemetry = {
    id: string;
    name: string;
    utilization: number | null;
    dedicatedUsage: number;
    sharedUsage: number;
    dedicatedTotal: number | null;
};

export type ProcessTelemetry = {
    pid: number;
    name: string;
    cpu: number;
    memory: number;
};

export type WindowsTelemetry = {
    disk: DiskTelemetry | null;
    network: NetworkTelemetry[] | null;
    gpu: GpuTelemetry[] | null;
    processes: ProcessTelemetry[] | null;
};

const telemetryScript = (refreshMs: number) => `
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)

$gpuNames = @{}
$gpuTotals = @{}
$controllers = @()

try {
    $controllers = @(get-CimInstance Win32_VideoController)
} catch {}

try {
    $devices = Get-PnpDevice -Class Display -PresentOnly

    foreach ($device in $devices) {
        try {
            $property = Get-PnpDeviceProperty -InstanceId $device.InstanceId -KeyName '{60B193CB-5276-4D0F-96FC-F173ABAD3EC6} 2'

            $hex = '{0:x16}' -f [uint64]$property.Data
            $high = $hex.Substring(0, 8)
            $low = $hex.Substring(8, 8)

            $key = 'luid_0x{0}_0x{1}' -f $high, $low
            $gpuNames[$key] = $device.FriendlyName

            $controller = $controllers |
                Where-Object { $_.PNPDeviceID -eq $device.InstanceId} |
                Select-Object -First 1
            
            $gpuTotals[$key] =$controller.AdapterRAM

            try {
                $driver = (Get-PnpDeviceProperty -InstanceId $device.InstanceId -KeyName 'DEVPKEY_Device_Driver').Data
                $path = Join-Path 'HKLM:/SYSTEM/CurrentControlSet/Control/Class' $driver
                $capacity = Get-ItemPropertyValue -LiteralPath $path -Name 'HardwareInformation.qwMemorySize'

                if ($capacity  -is [byte[]]) {
                    $capacity = [BitConverter]::ToUInt64($capacity, 0)
                }

                if ($capacity -gt 0) {
                    $gpuTotals[$key] = $capacity
                }
            } catch {}
        } catch {}
    }
} catch {}

$logicalCores = [Math]::Max(1, [Environment]::ProcessorCount)

while ($true) {
    $disk = $null
    $network = $null
    $gpu = $null
    $processes = $null
    
    try {
        $disk = Get-CimInstance Win32_perfFormattedData_PerfDisk_PhysicalDisk -Property Name, DiskReadBytesPersec, DiskWriteBytesPersec, PercentIdleTime |
            Where-Object { $_.Name -eq '_Total' } |
            Select-Object Name, DiskReadBytesPersec, DiskWriteBytesPersec, PercentIdleTime
    } catch {}
            
    try {
        $network = @(Get-CimInstance Win32_PerfFormattedData_Tcpip_NetworkInterface -Property Name, BytesReceivedPersec, BytesSentPersec |
            Select-Object Name, BytesReceivedPersec, BytesSentPersec)
    } catch {}

    try {
        $memory = @(Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUAdapterMemory -Property Name, DedicatedUsage, SharedUsage)

        $engineLoads = @{}
        $adapterLoads = @{}
        $engineAvailable = $false

        try {
            $engines = Get-CimInstance Win32_PerfFormattedData_GpuPerformanceCounters_GPUEngine -Property Name, UtilizationPercentage

            foreach ($engine in $engines) {
                if ($engine.Name -match '^pid_[0-9]+_') {
                    $key = $engine.Name -replace '^pid_[0-9]+_', ''
                    $engineLoads[$key] += [double]$engine.UtilizationPercentage
                }
            }
            
            foreach ($key in $engineLoads.keys) {
                if ($key -match '^(luid_.*?_phys_[0-9]+)_eng_') {
                    $adapter = $Matches[1]

                    $adapterLoads[$adapter] = [Math]::Max(
                        [double]$adapterLoads[$adapter],
                        $engineLoads[$key]
                    )
                }
            }
            
            $engineAvailable = $true
        } catch {}
         $gpu = @(
            foreach ($adapter in $memory) {
                $id = $adapter.Name
                $luid = $id -replace '_phys_[0-9]+$', ''
                $name = $gpuNames[$luid]
                if (-not $name) {
                    continue
                }
                $usage = $null

                if ($engineAvailable) {
                    $usage = [Math]::Min(
                        100, [double]$adapterLoads[$id]
                    )
                }
                
                [PSCustomObject]@{
                    id = $id
                    name = $name
                    utilization = $usage
                    dedicatedUsage = [double]$adapter.DedicatedUsage
                    sharedUsage = [double]$adapter.sharedUsage
                    dedicatedTotal = $gpuTotals[$luid]
                }
            }
         )
    } catch {}

    try {
        $processes = @(
            Get-CimInstance Win32_PerfFormattedData_PerfProc_process -Property IDProcess, Name, PercentProcessorTime, WorkingSetPrivate |
                Where-Object { $_.IDProcess -gt 0 -and $_.Name -ne '_Total' } |
                ForEach-Object {
                    [PSCustomObject]@{
                        pid = [int]$_.IDProcess
                        name = $_.Name
                        cpu = [Math]::min(
                            100.0, [double]$_.PercentProcessorTime / $logicalCores
                        )
                        memory = [double]$_.WorkingSetPrivate
                    }
                }
        )
    } catch {}
    
    [PSCustomObject]@{
        disk = $disk
        network = $network
        gpu = $gpu
        processes = $processes
    } | ConvertTo-Json -Depth 4 -Compress
    
    Start-Sleep -Milliseconds ${refreshMs}
}`

export function startWindowsMonitor(refreshMs = 2000) {
    return Bun.spawn(
        [
            "powershell.exe",
            "-NoProfile",
            "-NonInteractive",
            "-Command",
            telemetryScript(refreshMs),
        ],
        {
            stdout: "pipe",
            stderr: "inherit",
        }
    );
}
