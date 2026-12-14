## SYS-Makers-Elysium
A retro sci-fi instpired terminal-based system resource monitor for windows, built with OpenTUI, react, typescrip and bun.

# Features
- Real-time CPU and memory utilization.
- Live CPU and memory history graphs.
- Storage capacity, disk activity and read/write speeds.
- Network interface monitoring with download and upload speed.
- GPU utilization and memory monitoring.
- Process monitoring, sorting and grouping.
- Responsive terminal layout with compact and detailed views.
- Live, Balanced, and Echo performance modes.
- Persistent user settings
- keyboard navigation.

## Installation
* Standalone executable *
1. Download elysium.exe from Github Releases section.
2. Open a terminal in the downloaded file's directory.
3. Run:
```
.\elysium.exe
```
No need for Bun installation.

* Run from source *
Make sure bun is installed.
```
bun install
bun run start
```
* Build from source *
```
bun run build
```
the executable will be generated in dist/elysium.exe

## Keyboard Controls

| Key | Action |
| :--- | :--- |
| `D` | Toggle detailed dashboard |
| `G` | Toggle GPU monitor |
| `P` | Toggle process monitor |
| `S` | Change process sorting |
| `A` | Toggle process grouping |
| `←` / `→` | Navigate process pages |
| `H` | Open settings |
| `R` | Cycle performance modes in settings |
| `ESC` | Exit Elysium |

## Screenshots

### Main Dashboard

![Main Dashboard](screenshots/dashboard.png)

### Detailed Dashboard

![Detailed Dashboard](screenshots/detailed.png)

### GPU monitor

![GGPU monitor](screenshots/gpu.png)

### Process Monitor

![process Monitor](screenshots/processes.png)

## System Requirements
- Windows x64
- Windows PowerShell
- A terminal with Unicode and color support

## License
It is licensed under the MIT license. 