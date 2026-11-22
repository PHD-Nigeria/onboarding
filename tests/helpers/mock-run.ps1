# MOCKED run of a generated installer on Linux PowerShell 7.
# WinGet and the Office tool are faked, the admin/elevation block is removed
# (it needs real Windows), and ProgramData/TEMP are redirected. Nothing is installed.
param([Parameter(Mandatory)][string]$Path)
$t = [IO.File]::ReadAllText($Path)
$body = $t.Substring($t.IndexOf('#' + 'PS-START'))
$s = $body.IndexOf('$isAdmin = ')
$e = $body.IndexOf('# ---- 2.')
if ($s -lt 0 -or $e -lt 0) { Write-Output 'MOCK-MARKERS-MISSING'; exit 3 }
$body = $body.Substring(0, $s) + $body.Substring($e)
$env:ProgramData = $env:PHD_MOCK_PD; $env:TEMP = $env:PHD_MOCK_PD
$env:COMPUTERNAME = 'TESTPC'; $env:USERNAME = 'tester'
$global:MockCodes = @{}
if ($env:PHD_MOCK_CODES) { ($env:PHD_MOCK_CODES | ConvertFrom-Json).PSObject.Properties | ForEach-Object { $global:MockCodes[$_.Name] = [int]$_.Value } }
function Read-Host { '' }
if ($env:PHD_MOCK_NO_WINGET -ne '1') {
  function global:winget.exe {
    $id = $args[2]
    $global:LASTEXITCODE = 0
    if ($global:MockCodes.ContainsKey($id)) { $global:LASTEXITCODE = $global:MockCodes[$id] }
    'mock winget ' + ($args -join ' ')
  }
}
Invoke-Expression $body
