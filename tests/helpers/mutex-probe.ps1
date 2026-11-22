# Calls the installer's REAL Probe-AcquireMutex (from part A of a generated installer).
param([Parameter(Mandatory)][string]$Path, [Parameter(Mandatory)][string]$Name, [int]$HoldSeconds = 0)
. (Join-Path $PSScriptRoot 'engine-parts.ps1')
$parts = Get-EnginePart $Path
Invoke-Expression $parts.A
$h = Probe-AcquireMutex $Name
"acquired=$($h.Acquired)"
if ($HoldSeconds -gt 0) { Start-Sleep -Seconds $HoldSeconds }
Probe-ReleaseMutex $h
