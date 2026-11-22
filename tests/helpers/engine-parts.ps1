# Shared by the mock harnesses: splits a generated installer at the section markers.
# Part A = data + probes (the only code that touches Windows)
# Part B = logic, Part C = run. No test hooks exist inside the installer itself.
function Get-EnginePart([string]$CmdPath) {
  $t = [IO.File]::ReadAllText($CmdPath)
  $body = $t.Substring($t.IndexOf('#' + 'PS-START'))
  $m2 = $body.IndexOf('# ==== 2. Logic')
  $m3 = $body.IndexOf('# ==== 3. Run')
  if ($m2 -lt 0 -or $m3 -lt 0 -or $body.IndexOf('# ==== 1. Probes') -lt 0) { throw 'MOCK-MARKERS-MISSING' }
  [pscustomobject]@{ A = $body.Substring(0, $m2); B = $body.Substring($m2, $m3 - $m2); C = $body.Substring($m3) }
}
