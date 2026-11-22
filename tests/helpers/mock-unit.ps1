# Unit checks of installer logic functions (parts A+B only; nothing is run).
# Prints "OK <name>" or "FAIL <name>: <why>" per check. LOGIC only, MOCKED.
param([Parameter(Mandatory)][string]$Path)
. (Join-Path $PSScriptRoot 'engine-parts.ps1')
$parts = Get-EnginePart $Path
Invoke-Expression ($parts.A + "`n" + $parts.B)
function Check([string]$name, [scriptblock]$body) {
  try { $r = & $body; if ($r -eq $true) { "OK $name" } else { "FAIL ${name}: got $r" } } catch { "FAIL ${name}: threw $($_.Exception.Message)" }
}
$sid = 'S-1-5-21-1-2-3-1001'
foreach ($nm in @('PHD\ada.obi', 'ada@phd.example', 'Ada Obi', 'o''brien')) {
  Check "token round trip: $nm" { $t = ConvertTo-PhdToken $nm $sid; $c = ConvertFrom-PhdToken $t; ($c.Name -eq $nm) -and ($c.Sid -eq $sid) -and ($t -match '^[A-Za-z0-9_-]+$') }
}
Check 'token empty is null' { $null -eq (ConvertFrom-PhdToken '') }
Check 'token with bad characters is null' { $null -eq (ConvertFrom-PhdToken 'abc;calc') }
Check 'token with quote/ampersand is null' { ($null -eq (ConvertFrom-PhdToken 'a"b')) -and ($null -eq (ConvertFrom-PhdToken 'a&b')) }
Check 'token not base64 json is null' { $null -eq (ConvertFrom-PhdToken 'AAAA') }
Check 'token too long is null' { $null -eq (ConvertFrom-PhdToken ('A' * 600)) }
Check 'token with shell metacharacters in name is null' {
  $t = ConvertTo-PhdToken 'x; calc & y' $sid; $null -eq (ConvertFrom-PhdToken $t) }
Check 'token with malformed SID is null' { $t = ConvertTo-PhdToken 'ada' 'not-a-sid'; $null -eq (ConvertFrom-PhdToken $t) }
$cur = [pscustomobject]@{ Name = 'PHD\admin'; Sid = 'S-1-5-21-1-2-3-500' }
$sameClaim = [pscustomobject]@{ Name = 'PHD\admin'; Sid = 'S-1-5-21-1-2-3-500' }
$otherClaim = [pscustomobject]@{ Name = 'PHD\tech'; Sid = 'S-1-5-21-1-2-3-1001' }
Check 'mode: admin, no token' { (Get-ContextMode $true $cur $null '') -eq 'direct-admin' }
Check 'mode: not admin, no token' { (Get-ContextMode $false $cur $null '') -eq 'unknown-context' }
Check 'mode: same SID' { (Get-ContextMode $true $cur $sameClaim 'tok') -eq 'same-account-elevation' }
Check 'mode: different SID' { (Get-ContextMode $true $cur $otherClaim 'tok') -eq 'different-account-elevation' }
Check 'mode: bad token' { (Get-ContextMode $true $cur $null 'garbage') -eq 'unknown-context' }
Check 'exit code 0 when all ok' { (Get-ExitCode @(@{ Ok = $true }, @{ Ok = $true })) -eq 0 }
Check 'exit code 1 when any not ok' { (Get-ExitCode @(@{ Ok = $true }, @{ Ok = $false })) -eq 1 }
Check 'Format-Code shows hex of negative code' { (Format-Code -1978335212) -eq '-1978335212 (0x8A150014)' }
